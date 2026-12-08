/* 오늘한장 — 생성기 검증. 활동 × 난이도 × 시드를 돌려 문제와 정답이 맞는지 확인한다.
   실행: node tests/fuzz.js [시드 개수] */
'use strict';
const path = require('path');
require(path.join(__dirname, '..', 'site', 'js', 'rng.js'));
require(path.join(__dirname, '..', 'site', 'js', 'activities.js'));
const { activities, makeRng, _internal } = globalThis.OH;

const SEEDS = +process.argv[2] || 400;
const failures = [];
const stats = {};
const fail = (id, level, seed, msg) => failures.push(`${id} L${level} seed=${seed}: ${msg}`);
const assert = (cond, id, level, seed, msg) => { if (!cond) fail(id, level, seed, msg); };

// 달력은 날짜에 따라 달라지므로 여러 달을 돌려 본다 (윤년 2월, 일요일로 시작하는 달 포함).
const DATES = [new Date(2026, 11, 8), new Date(2027, 1, 14), new Date(2028, 1, 29), new Date(2026, 1, 1), new Date(2027, 7, 31), new Date(2026, 10, 30)];

const checks = {
  calc(o, a) {
    a(o.check.every(p => p.ans === (p.op === '+' ? p.a + p.b : p.op === '−' ? p.a - p.b : p.a * p.b)), '정답 불일치');
    a(o.check.every(p => p.ans >= 0), '음수 답');
    a(new Set(o.check.map(p => p.a + p.op + p.b)).size === o.check.length, '중복 문제');
  },
  sequence(o, a, level) {
    for (const r of o.check) {
      a(r.vals.every((v, i) => i === 0 || v - r.vals[i - 1] === r.step), '등차 아님');
      a(r.vals.every(v => v > 0), '0 이하 숫자');
      a(r.blanks.size === [2, 3, 4][level], '빈칸 수');
      a(!r.blanks.has(0) && !r.blanks.has(1), '앞 두 칸이 비어 규칙을 알 수 없음');
    }
  },
  money(o, a) {
    a(o.check.every(p => p.sum === p.items.reduce((x, y) => x + y, 0)), '합계 불일치');
    a(new Set(o.check.map(p => p.sum)).size === o.check.length, '같은 합계 중복');
  },
  clock(o, a) {
    a(o.check.length === 6 && new Set(o.check.map(t => t.h * 60 + t.m)).size === 6, '시각 중복');
    a(o.check.every(t => t.h >= 1 && t.h <= 12 && t.m >= 0 && t.m < 60), '시각 범위');
  },
  date(o, a) {
    a(o.check.blanks.every(d => d >= 1 && d <= o.check.last), '빈칸 날짜 범위');
    a(new Set(o.check.blanks).size === o.check.blanks.length, '빈칸 중복');
  },
  wordsearch(o, a, level) {
    const { words, grid, placed } = o.check;
    const size = [6, 8, 10][level];
    a(grid.length === size && grid.every(r => r.length === size && r.every(ch => ch && ch.length === 1)), '글자판 크기/빈칸');
    a(words.length === [4, 6, 8][level], '낱말 수');
    a(placed.every(p => [...p.w].every((ch, i) => grid[p.r + p.dr * i][p.c + p.dc * i] === ch)), '낱말이 글자판에 없음');
    const dup = words.filter(w => _internal.countWord(grid, w) !== 1).length;
    stats.wsNonUnique = (stats.wsNonUnique || 0) + (dup ? 1 : 0);
    a(dup === 0, '낱말이 두 번 이상 나타남');
  },
  chosung(o, a) {
    a(o.check.length === 8 && new Set(o.check.map(x => x.w)).size === 8, '낱말 중복');
    a(o.check.every(x => x.hint.length === x.w.length && x.hint !== x.w), '초성 변환');
  },
  proverb(o, a, level) {
    a(o.check.length === (level === 2 ? 10 : 8), '문항 수');
    a(new Set(o.check.map(p => p.ans)).size === o.check.length, '정답 중복');
  },
  odd(o, a, level) {
    a(o.check.length === [6, 7, 8][level], '줄 수');
    a(o.check.every(r => r.base !== r.odd && r.at >= 0 && r.at < [6, 8, 10][level]), '다른 글자 위치');
  },
  maze(o, a) {
    const { n, path: p, right, down } = o.check;
    a(p[0][0] === 0 && p[0][1] === 0 && p[p.length - 1][0] === n - 1 && p[p.length - 1][1] === n - 1, '경로 시작/끝');
    const open = (r, c, nr, nc) => (nr === r ? !right[r][Math.min(c, nc)] : !down[Math.min(r, nr)][c]);
    a(p.every((cell, i) => i === 0 || (Math.abs(cell[0] - p[i - 1][0]) + Math.abs(cell[1] - p[i - 1][1]) === 1 && open(p[i - 1][0], p[i - 1][1], cell[0], cell[1]))), '경로가 벽을 통과');
    // 완전 미로: 열린 통로 수 = 칸 수 - 1 (길이 하나뿐)
    let passages = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (c < n - 1 && !right[r][c]) passages++;
      if (r < n - 1 && !down[r][c]) passages++;
    }
    a(passages === n * n - 1, '길이 여러 개이거나 막힌 칸 있음');
  },
  sudoku(o, a, level) {
    for (const g of o.check) {
      const { N, br, bc, sol, puz } = g;
      const full = new Set(Array.from({ length: N }, (_, i) => i + 1));
      const same = arr => arr.length === N && arr.every(v => full.has(v)) && new Set(arr).size === N;
      for (let i = 0; i < N; i++) {
        a(same(sol[i]), '가로줄 중복');
        a(same(sol.map(r => r[i])), '세로줄 중복');
      }
      for (let r0 = 0; r0 < N; r0 += br) for (let c0 = 0; c0 < N; c0 += bc) {
        const box = [];
        for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) box.push(sol[r0 + i][c0 + j]);
        a(same(box), '상자 중복');
      }
      a(puz.every((row, r) => row.every((v, c) => v === 0 || v === sol[r][c])), '문제와 정답 불일치');
      a(g.count(puz.map(r => r.slice()), 2) === 1, '답이 하나가 아님');
      const blanks = puz.flat().filter(v => !v).length;
      const key = 'sdkBlanksMin' + level;
      stats[key] = Math.min(stats[key] === undefined ? 99 : stats[key], blanks);
    }
  },
  copy(o, a) {
    a(o.check.pats.every(p => p.length === o.check.steps), '선 개수 부족');
  },
  mandala() {}
};

for (const act of activities) {
  for (let level = 0; level < 3; level++) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const date = DATES[seed % DATES.length];
      let out;
      try {
        out = act.make(makeRng(seed * 2654435761), level, { date });
      } catch (e) {
        fail(act.id, level, seed, '예외: ' + e.message);
        continue;
      }
      const a = (cond, msg) => assert(cond, act.id, level, seed, msg);
      a(out.title && out.inst && typeof out.body === 'string' && out.body.length > 20, '빈 결과');
      a(!/NaN|undefined|Infinity/.test(out.body + out.answer), 'NaN/undefined 포함');
      checks[act.id](out, a, level);
    }
  }
}

// 같은 시드 → 같은 결과
for (const act of activities) {
  const one = act.make(makeRng(777), 1, { date: DATES[0] }).body;
  const two = act.make(makeRng(777), 1, { date: DATES[0] }).body;
  if (one !== two) failures.push(`${act.id}: 같은 시드인데 결과가 다름`);
}

const total = activities.length * 3 * SEEDS;
console.log(`활동 ${activities.length}종 × 난이도 3 × 시드 ${SEEDS} = ${total}장 검사`);
console.log('통계:', JSON.stringify(stats));
if (failures.length) {
  console.log(`실패 ${failures.length}건`);
  console.log(failures.slice(0, 25).join('\n'));
  process.exit(1);
}
console.log('모두 통과');
