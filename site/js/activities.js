/* 오늘한장 — 활동지 생성기.
   각 활동은 make(rng, level, ctx) → { title, inst, body, answer } 를 돌려준다.
   body/answer 는 HTML 문자열이고 DOM 을 쓰지 않으므로 Node 에서도 검증할 수 있다.
   level: 0 쉬움 · 1 보통 · 2 어려움 */
(function (global) {
  'use strict';
  const OH = (global.OH = global.OH || {});

  const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const won = n => n.toLocaleString('ko-KR');
  const num = i => String(i + 1); // 문항 번호. 동그라미 모양은 CSS(.n)가 그린다.
  const f = x => +x.toFixed(2);
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const ansLine = items =>
    `<p class="ans-line">${items.map((t, i) => `<span><b>${num(i)}.</b> ${t}</span>`).join('')}</p>`;

  const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const chosung = word => [...word].map(ch => {
    const c = ch.charCodeAt(0) - 0xac00;
    return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
  }).join('');

  /* ---------- 낱말 자료 ---------- */
  const WORDS = {
    '과일': ['사과', '포도', '수박', '참외', '딸기', '복숭아', '바나나', '자두', '앵두', '살구', '대추', '모과', '석류', '매실', '오렌지', '토마토', '홍시', '곶감', '한라봉', '무화과'],
    '동물': ['호랑이', '토끼', '사슴', '다람쥐', '고양이', '강아지', '코끼리', '기린', '원숭이', '거북이', '여우', '늑대', '송아지', '염소', '돼지', '오리', '까치', '제비', '참새', '두루미'],
    '음식': ['김치', '된장국', '비빔밥', '불고기', '잡채', '떡국', '송편', '냉면', '칼국수', '수제비', '김밥', '만두', '갈비찜', '삼계탕', '미역국', '식혜', '수정과', '부침개', '약과', '인절미'],
    '꽃과 나무': ['진달래', '개나리', '무궁화', '장미', '국화', '해바라기', '민들레', '코스모스', '봉선화', '동백', '목련', '벚꽃', '소나무', '대나무', '은행나무', '단풍나무', '버드나무', '채송화', '나팔꽃', '수선화'],
    '명절과 풍습': ['설날', '추석', '단오', '동지', '한식', '세배', '윷놀이', '널뛰기', '연날리기', '제기차기', '강강술래', '씨름', '그네', '차례', '성묘', '한복', '복주머니', '팥죽', '부럼', '보름달'],
    '집안 물건': ['냉장고', '세탁기', '전화기', '텔레비전', '라디오', '시계', '거울', '이불', '베개', '장롱', '밥상', '숟가락', '젓가락', '주전자', '냄비', '다리미', '빗자루', '우산', '안경', '달력'],
    '우리나라 도시': ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '수원', '춘천', '강릉', '청주', '전주', '목포', '여수', '경주', '안동', '제주', '포항', '진주', '속초'],
    '옛 추억': ['고무신', '가마솥', '아궁이', '장독대', '우물', '초가집', '물레방아', '달구지', '지게', '호롱불', '절구', '맷돌', '다듬이', '연탄', '도시락', '딱지', '구슬', '팽이', '새참', '원두막'],
    '날씨와 계절': ['봄바람', '소나기', '장마', '무지개', '단풍', '첫눈', '눈사람', '고드름', '아지랑이', '이슬', '서리', '안개', '햇살', '천둥', '번개', '가을', '여름', '겨울', '꽃샘추위', '함박눈'],
    '직업': ['선생님', '의사', '간호사', '농부', '어부', '목수', '요리사', '경찰관', '소방관', '군인', '기관사', '집배원', '미용사', '이발사', '약사', '가수', '화가', '기자', '운전사', '재봉사']
  };
  const THEMES = Object.keys(WORDS);
  const FILLER = [...'가나다라마바사아자차카타파하고노도로모보소오조초코토포호구누두루무부수우주추쿠투푸후기니디리미비시이지치키티피히강산들물불길밤낮꿈빛'];

  const PROVERBS = [
    '가는 말이 고와야 오는 [말]이 곱다', '낮말은 새가 듣고 밤말은 [쥐]가 듣는다', '소 잃고 [외양간] 고친다',
    '원숭이도 [나무]에서 떨어진다', '호랑이도 제 [말] 하면 온다', '백지장도 맞들면 [낫다]', '티끌 모아 [태산]',
    '세 살 버릇 [여든]까지 간다', '고래 싸움에 [새우] 등 터진다', '돌다리도 [두들겨] 보고 건너라',
    '하늘이 무너져도 솟아날 [구멍]이 있다', '콩 심은 데 콩 나고 팥 심은 데 [팥] 난다', '발 없는 말이 [천 리] 간다',
    '등잔 밑이 [어둡다]', '누워서 [떡] 먹기', '금강산도 [식후경]', '우물 안 [개구리]', '바늘 도둑이 [소] 도둑 된다',
    '아니 땐 굴뚝에 [연기] 날까', '가랑비에 [옷] 젖는 줄 모른다', '까마귀 날자 [배] 떨어진다', '꿩 먹고 [알] 먹기',
    '낫 놓고 [기역] 자도 모른다', '닭 쫓던 개 [지붕] 쳐다본다', '뛰는 놈 위에 [나는] 놈 있다', '믿는 [도끼]에 발등 찍힌다',
    '서당 개 삼 년이면 [풍월]을 읊는다', '쇠귀에 [경] 읽기', '열 번 찍어 안 넘어가는 [나무] 없다',
    '윗물이 맑아야 [아랫물]이 맑다', '작은 [고추]가 맵다', '지렁이도 밟으면 [꿈틀]한다', '천 리 길도 한 [걸음]부터',
    '하룻강아지 [범] 무서운 줄 모른다', '구슬이 서 말이라도 [꿰어야] 보배', '사공이 많으면 배가 [산]으로 간다',
    '빈 [수레]가 요란하다', '고생 끝에 [낙]이 온다', '벼는 익을수록 [고개]를 숙인다', '개구리 [올챙이] 적 생각 못 한다',
    '수박 [겉] 핥기', '식은 [죽] 먹기', '울며 [겨자] 먹기', '말 한마디로 천 냥 [빚]을 갚는다',
    '백 번 듣는 것이 한 번 [보는] 것만 못하다', '피는 [물]보다 진하다', '가재는 [게] 편', '공든 [탑]이 무너지랴'
  ];

  const ODD = [
    [['물', '불'], ['산', '신'], ['6', '9'], ['달', '말'], ['봄', '몸'], ['눈', '문'], ['밥', '법'], ['강', '감']],
    [['곰', '곱'], ['달', '닫'], ['눈', '논'], ['봄', '볼'], ['손', '솜'], ['집', '짐'], ['길', '긴'], ['말', '밀'], ['별', '벌']],
    [['몸', '뭄'], ['재', '제'], ['개', '게'], ['꽃', '꼿'], ['회', '화'], ['은', '온'], ['왜', '웨'], ['멍', '명'], ['홍', '흥'], ['를', '롤']]
  ];

  /* ---------- 숫자 · 계산 ---------- */
  function calc(rng, level) {
    const total = level === 2 ? 16 : 12;
    const probs = [], seen = new Set();
    while (probs.length < total) {
      let a, b, op;
      if (level === 0) {
        op = rng.chance(0.6) ? '+' : '−';
        a = rng.int(1, 9); b = rng.int(1, 9);
        if (op === '−' && b > a) [a, b] = [b, a];
      } else if (level === 1) {
        op = rng.chance(0.5) ? '+' : '−';
        a = rng.int(10, 49); b = rng.int(2, 9);
      } else {
        const t = rng.int(0, 2);
        if (t === 0) { op = '+'; a = rng.int(12, 68); b = rng.int(11, 30); }
        else if (t === 1) { op = '−'; a = rng.int(30, 99); b = rng.int(11, 29); }
        else { op = '×'; a = rng.int(2, 9); b = rng.int(2, 9); }
      }
      const key = `${a}${op}${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      probs.push({ a, b, op, ans: op === '+' ? a + b : op === '−' ? a - b : a * b });
    }
    return {
      title: level === 2 ? '덧셈 · 뺄셈 · 곱셈' : '덧셈과 뺄셈',
      inst: '계산해서 빈칸에 답을 써 보세요.',
      body: `<ol class="calc lv${level}">${probs.map((p, i) =>
        `<li><span class="n">${num(i)}</span><span class="q">${p.a} ${p.op} ${p.b} =</span><span class="box"></span></li>`).join('')}</ol>`,
      answer: ansLine(probs.map(p => p.ans)),
      check: probs
    };
  }

  function sequence(rng, level) {
    const steps = [[1, 1, 2, 1], [2, 5, 10, -1, 3], [3, 4, 6, 7, -2, -3, -5]][level];
    const nBlank = [2, 3, 4][level], len = 8;
    const rows = range(1, 6).map(() => {
      const step = rng.pick(steps);
      const start = step > 0 ? rng.int(1, level === 0 ? 12 : 30) : rng.int(len * -step + 1, len * -step + 30);
      const vals = range(0, len - 1).map(i => start + i * step);
      const blanks = new Set(rng.sample(range(2, len - 1), nBlank));
      return { vals, blanks, step };
    });
    return {
      title: '빠진 숫자 채우기',
      inst: '숫자가 놓인 규칙을 찾아 빈칸에 알맞은 숫자를 써 보세요.',
      body: `<ol class="seq">${rows.map((r, i) => `<li><span class="n">${num(i)}</span>${r.vals.map((v, k) =>
        r.blanks.has(k) ? '<span class="cell blank"></span>' : `<span class="cell">${v}</span>`).join('')}</li>`).join('')}</ol>`,
      answer: ansLine(rows.map(r => r.vals.filter((_, k) => r.blanks.has(k)).join(', '))),
      check: rows
    };
  }

  function money(rng, level) {
    const pool = [[100, 500], [50, 100, 500, 1000], [10, 50, 100, 500, 1000, 5000, 10000]][level];
    const [lo, hi] = [[3, 5], [4, 6], [6, 8]][level];
    const count = level === 2 ? 3 : 4;
    const probs = [], sums = new Set();
    while (probs.length < count) {
      const items = range(1, rng.int(lo, hi)).map(() => rng.pick(pool)).sort((a, b) => b - a);
      const sum = items.reduce((a, b) => a + b, 0);
      if (sums.has(sum)) continue;
      sums.add(sum);
      probs.push({ items, sum });
    }
    const item = v => v >= 1000
      ? `<span class="bill"><b>${won(v)}</b>원</span>`
      : `<span class="coin c${v}"><b>${v}</b></span>`;
    return {
      title: '돈 세기',
      inst: '동전과 지폐를 모두 합하면 얼마인지 써 보세요.',
      body: `<ol class="money">${probs.map((p, i) =>
        `<li><span class="n">${num(i)}</span><div class="purse">${p.items.map(item).join('')}</div>` +
        `<div class="total">모두 <span class="box"></span> 원</div></li>`).join('')}</ol>`,
      answer: ansLine(probs.map(p => `${won(p.sum)}원`)),
      check: probs
    };
  }

  /* ---------- 날짜 · 생활 ---------- */
  function clockSvg(h, m) {
    let s = '<svg viewBox="0 0 200 200" class="clock" role="img" aria-label="시계 그림">' +
      '<circle cx="100" cy="100" r="95" fill="#fff" stroke="#111" stroke-width="4"/>';
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, big = i % 5 === 0, r1 = big ? 83 : 88;
      s += `<line x1="${f(100 + r1 * Math.sin(a))}" y1="${f(100 - r1 * Math.cos(a))}" x2="${f(100 + 93 * Math.sin(a))}" y2="${f(100 - 93 * Math.cos(a))}" stroke="#111" stroke-width="${big ? 3 : 1}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const a = n * Math.PI / 6;
      s += `<text x="${f(100 + 69 * Math.sin(a))}" y="${f(100 - 69 * Math.cos(a))}" font-size="21" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#111">${n}</text>`;
    }
    const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    s += `<line x1="100" y1="100" x2="${f(100 + 36 * Math.sin(ha))}" y2="${f(100 - 36 * Math.cos(ha))}" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;
    s += `<line x1="100" y1="100" x2="${f(100 + 56 * Math.sin(ma))}" y2="${f(100 - 56 * Math.cos(ma))}" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>`;
    return s + '<circle cx="100" cy="100" r="6" fill="#111"/></svg>';
  }

  function clock(rng, level) {
    const minutes = [[0, 30], [0, 15, 30, 45], range(0, 11).map(i => i * 5)][level];
    const times = [], seen = new Set();
    while (times.length < 6) {
      const h = rng.int(1, 12), m = rng.pick(minutes);
      if (seen.has(h * 60 + m)) continue;
      seen.add(h * 60 + m);
      times.push({ h, m });
    }
    return {
      title: '시계 보기',
      inst: '시계를 보고 몇 시 몇 분인지 써 보세요. 짧은 바늘이 시, 긴 바늘이 분입니다.',
      body: `<ol class="clocks">${times.map((t, i) =>
        `<li><span class="n">${num(i)}</span>${clockSvg(t.h, t.m)}<span class="clock-ans"><i></i>시 <i></i>분</span></li>`).join('')}</ol>`,
      answer: ansLine(times.map(t => `${t.h}시 ${t.m}분`)),
      check: times
    };
  }

  function dateSheet(rng, level, ctx) {
    const d = (ctx && ctx.date) || new Date();
    const y = d.getFullYear(), m = d.getMonth();
    const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
    const blanks = rng.sample(range(1, last), [5, 9, 14][level]).sort((a, b) => a - b);
    const blankSet = new Set(blanks);
    let rows = '';
    for (let day = 1 - first; day <= last;) {
      rows += '<tr>';
      for (let i = 0; i < 7; i++, day++) {
        if (day < 1 || day > last) rows += '<td class="off"></td>';
        else rows += blankSet.has(day) ? '<td class="blank"></td>' : `<td>${day}</td>`;
      }
      rows += '</tr>';
    }
    const qs = [];
    if (level >= 1) qs.push({ q: '이번 달은 며칠까지 있나요?', unit: '일', a: `${last}일` });
    if (level >= 2) {
      qs.push({ q: '이번 달 첫 번째 일요일은 며칠인가요?', unit: '일', a: `${1 + (7 - first) % 7}일` });
      qs.push({ q: '이번 달 15일은 무슨 요일인가요?', unit: '요일', a: `${DAYS[new Date(y, m, 15).getDay()]}요일` });
    }
    return {
      title: '오늘 날짜 알기',
      inst: '오늘 날짜를 쓰고, 달력의 빈칸을 채워 보세요.',
      body:
        '<div class="today">' +
        '<p>오늘은 <span class="box w3"></span>년 <span class="box"></span>월 <span class="box"></span>일 <span class="box"></span>요일입니다.</p>' +
        '<p>지금 계절에 ○표 하세요. <span class="season"><span>봄</span><span>여름</span><span>가을</span><span>겨울</span></span></p>' +
        '</div>' +
        `<h4 class="cal-title">${y}년 ${m + 1}월 달력</h4>` +
        `<table class="cal"><thead><tr>${DAYS.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>` +
        (qs.length ? `<ol class="date-q">${qs.map((x, i) =>
          `<li><span class="n">${num(i)}</span><span class="qt">${x.q}</span><span class="box"></span><span>${x.unit}</span></li>`).join('')}</ol>` : ''),
      answer: `<p class="ans-line"><span><b>달력 빈칸</b> ${blanks.join(', ')}</span>${qs.map((x, i) => `<span><b>${num(i)}.</b> ${x.a}</span>`).join('')}</p>`,
      check: { blanks, last, first }
    };
  }

  /* ---------- 말 · 글 ---------- */
  function countWord(grid, w) {
    const n = grid.length;
    let c = 0;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1]]) {
      for (let r = 0; r + dr * (w.length - 1) < n; r++) {
        for (let col = 0; col + dc * (w.length - 1) < n; col++) {
          let ok = true;
          for (let i = 0; i < w.length; i++) if (grid[r + dr * i][col + dc * i] !== w[i]) { ok = false; break; }
          if (ok) c++;
        }
      }
    }
    return c;
  }

  function wordSearch(rng, level) {
    const size = [6, 8, 10][level], nWords = [4, 6, 8][level], maxLen = [3, 4, 5][level];
    const dirs = level === 2 ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0]];
    const theme = rng.pick(THEMES);
    const candidates = WORDS[theme].filter(w => w.length >= 2 && w.length <= maxLen);
    let result = null;
    for (let attempt = 0; attempt < 80; attempt++) {
      const words = rng.sample(candidates, nWords);
      const grid = range(1, size).map(() => Array(size).fill(''));
      const placed = [];
      let ok = true;
      for (const w of words.slice().sort((a, b) => b.length - a.length)) {
        let done = false;
        for (let t = 0; t < 300 && !done; t++) {
          const [dr, dc] = rng.pick(dirs);
          const r = rng.int(0, size - 1 - dr * (w.length - 1)), c = rng.int(0, size - 1 - dc * (w.length - 1));
          let fits = true;
          for (let i = 0; i < w.length; i++) {
            const ch = grid[r + dr * i][c + dc * i];
            if (ch && ch !== w[i]) { fits = false; break; }
          }
          if (!fits) continue;
          for (let i = 0; i < w.length; i++) grid[r + dr * i][c + dc * i] = w[i];
          placed.push({ w, r, c, dr, dc });
          done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      const hit = grid.map(row => row.map(ch => !!ch));
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = rng.pick(FILLER);
      result = { words, grid, hit, placed };
      if (words.every(w => countWord(grid, w) === 1)) break;
    }
    const table = (cls, mark) => `<table class="ws ${cls}">${result.grid.map((row, r) =>
      `<tr>${row.map((ch, c) => `<td${mark && result.hit[r][c] ? ' class="hit"' : ''}>${ch}</td>`).join('')}</tr>`).join('')}</table>`;
    return {
      title: `낱말 찾기 — ${theme}`,
      inst: level === 2
        ? '아래 낱말을 글자판에서 찾아 묶어 보세요. 가로(→), 세로(↓), 대각선(↘)으로 숨어 있습니다.'
        : '아래 낱말을 글자판에서 찾아 묶어 보세요. 가로(→)나 세로(↓)로 숨어 있습니다.',
      body: `<div class="ws-wrap">${table('lv' + level, false)}<div class="ws-words"><b>찾을 낱말</b>${result.words.map(w => `<span>${w}</span>`).join('')}</div></div>`,
      answer: table('mini', true),
      check: result
    };
  }

  function chosungQuiz(rng, level) {
    const [lo, hi] = [[2, 3], [2, 3], [3, 5]][level];
    const all = [];
    THEMES.forEach(theme => WORDS[theme].forEach(w => { if (w.length >= lo && w.length <= hi) all.push({ theme, w }); }));
    const picked = rng.sample(all, 8);
    const hint = w => level === 0 ? w[0] + chosung(w.slice(1)) : chosung(w);
    return {
      title: '초성 퀴즈',
      inst: level === 0
        ? '첫 글자와 초성을 보고 알맞은 낱말을 써 보세요.'
        : '초성을 보고 알맞은 낱말을 써 보세요.',
      body: `<ol class="cho">${picked.map((p, i) =>
        `<li><span class="n">${num(i)}</span><span class="tag">${p.theme}</span><span class="hint">${hint(p.w)}</span><span class="line"></span></li>`).join('')}</ol>`,
      answer: ansLine(picked.map(p => p.w)) + '<p class="ans-note">초성이 맞는 다른 낱말도 정답으로 인정해 주세요.</p>',
      check: picked.map(p => ({ w: p.w, hint: hint(p.w) }))
    };
  }

  function proverb(rng, level) {
    const count = level === 2 ? 10 : 8;
    const picked = [], used = new Set();
    for (const s of rng.shuffle(PROVERBS)) {
      const m = s.match(/^(.*)\[(.+)\](.*)$/);
      if (used.has(m[2])) continue;
      used.add(m[2]);
      picked.push({ pre: m[1], ans: m[2], post: m[3] });
      if (picked.length === count) break;
    }
    const blank = p => `<span class="pv-blank" style="min-width:${f(Math.max(2.6, p.ans.length * 1.5))}em">${level === 1 ? `<i>${chosung(p.ans)}</i>` : ''}</span>`;
    const bank = level === 0
      ? `<div class="bank"><b>보기</b>${rng.shuffle(picked.map(p => p.ans)).map(w => `<span>${w}</span>`).join('')}</div>`
      : '';
    return {
      title: '속담 완성하기',
      inst: ['보기에서 알맞은 말을 골라 속담을 완성해 보세요.', '초성을 보고 빈칸에 알맞은 말을 써 보세요.', '빈칸에 알맞은 말을 써서 속담을 완성해 보세요.'][level],
      body: `${bank}<ol class="pv lv${level}">${picked.map((p, i) =>
        `<li><span class="n">${num(i)}</span><span class="pt">${p.pre}${blank(p)}${p.post}</span></li>`).join('')}</ol>`,
      answer: ansLine(picked.map(p => p.ans)),
      check: picked
    };
  }

  /* ---------- 집중 · 관찰 ---------- */
  function oddOne(rng, level) {
    const cols = [6, 8, 10][level];
    const rows = rng.sample(ODD[level], [6, 7, 8][level]).map(p => {
      const [base, odd] = rng.chance(0.5) ? p : [p[1], p[0]];
      return { base, odd, at: rng.int(0, cols - 1) };
    });
    return {
      title: '다른 글자 찾기',
      inst: '줄마다 다른 글자가 하나씩 숨어 있습니다. 찾아서 ○표 하세요.',
      body: `<ol class="odd lv${level}">${rows.map((r, i) =>
        `<li><span class="n">${num(i)}</span><span class="chars">${range(0, cols - 1).map(k => `<span>${k === r.at ? r.odd : r.base}</span>`).join('')}</span></li>`).join('')}</ol>`,
      answer: ansLine(rows.map(r => `${r.at + 1}번째 ‘${r.odd}’`)),
      check: rows
    };
  }

  function maze(rng, level) {
    const n = [7, 10, 14][level];
    const right = range(1, n).map(() => Array(n).fill(true));
    const down = range(1, n).map(() => Array(n).fill(true));
    const seen = range(1, n).map(() => Array(n).fill(false));
    const around = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && x >= 0 && y < n && x < n);
    const stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) {
      const [r, c] = stack[stack.length - 1];
      const nb = around(r, c).filter(([y, x]) => !seen[y][x]);
      if (!nb.length) { stack.pop(); continue; }
      const [nr, nc] = rng.pick(nb);
      if (nr === r) right[r][Math.min(c, nc)] = false; else down[Math.min(r, nr)][c] = false;
      seen[nr][nc] = true;
      stack.push([nr, nc]);
    }
    const open = (r, c, nr, nc) => (nr === r ? !right[r][Math.min(c, nc)] : !down[Math.min(r, nr)][c]);
    const prev = new Map([[0, -1]]), queue = [[0, 0]];
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [nr, nc] of around(r, c)) {
        if (prev.has(nr * n + nc) || !open(r, c, nr, nc)) continue;
        prev.set(nr * n + nc, r * n + c);
        queue.push([nr, nc]);
      }
    }
    const path = [];
    for (let k = n * n - 1; k !== -1; k = prev.get(k)) path.push([Math.floor(k / n), k % n]);
    path.reverse();

    const s = 100 / n;
    let d = `M${f(s)} 0H100V100M${f(100 - s)} 100H0V0`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (c < n - 1 && right[r][c]) d += `M${f((c + 1) * s)} ${f(r * s)}v${f(s)}`;
      if (r < n - 1 && down[r][c]) d += `M${f(c * s)} ${f((r + 1) * s)}h${f(s)}`;
    }
    const sw = [1.1, 0.9, 0.7][level];
    const svg = (cls, solved) =>
      `<svg viewBox="-3 -9 106 118" class="maze ${cls}" role="img" aria-label="미로">` +
      (solved ? `<polyline points="${f(s / 2)},-3 ${path.map(([r, c]) => `${f((c + 0.5) * s)},${f((r + 0.5) * s)}`).join(' ')} ${f(100 - s / 2)},103" fill="none" stroke="#9a9a9a" stroke-width="${f(s * 0.32)}" stroke-linejoin="round" stroke-linecap="round"/>` : '') +
      `<path d="${d}" fill="none" stroke="#111" stroke-width="${sw}" stroke-linecap="square"/>` +
      (solved ? '' : `<text x="${f(Math.max(s / 2, 5))}" y="-3.4" font-size="4.4" font-weight="700" text-anchor="middle" fill="#111">출발</text>` +
        `<text x="${f(Math.min(100 - s / 2, 95))}" y="106.8" font-size="4.4" font-weight="700" text-anchor="middle" fill="#111">도착</text>`) +
      '</svg>';
    return {
      title: '미로 찾기',
      inst: '출발에서 도착까지 길을 찾아 선으로 이어 보세요.',
      body: svg('', false),
      answer: svg('mini', true),
      check: { n, path, right, down }
    };
  }

  function makeSudoku(rng, br, bc, blanks) {
    const N = br * bc;
    const sol = range(1, N).map(() => Array(N).fill(0));
    const fits = (g, r, c, v) => {
      for (let i = 0; i < N; i++) if (g[r][i] === v || g[i][c] === v) return false;
      const r0 = r - (r % br), c0 = c - (c % bc);
      for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) if (g[r0 + i][c0 + j] === v) return false;
      return true;
    };
    const fill = pos => {
      if (pos === N * N) return true;
      const r = Math.floor(pos / N), c = pos % N;
      for (const v of rng.shuffle(range(1, N))) {
        if (!fits(sol, r, c, v)) continue;
        sol[r][c] = v;
        if (fill(pos + 1)) return true;
        sol[r][c] = 0;
      }
      return false;
    };
    fill(0);
    const count = (g, limit) => {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (g[r][c]) continue;
        let total = 0;
        for (let v = 1; v <= N && total < limit; v++) {
          if (!fits(g, r, c, v)) continue;
          g[r][c] = v;
          total += count(g, limit - total);
          g[r][c] = 0;
        }
        return total;
      }
      return 1;
    };
    const puz = sol.map(row => row.slice());
    let removed = 0;
    for (const pos of rng.shuffle(range(0, N * N - 1))) {
      if (removed >= blanks) break;
      const r = Math.floor(pos / N), c = pos % N, keep = puz[r][c];
      puz[r][c] = 0;
      if (count(puz.map(row => row.slice()), 2) === 1) removed++; else puz[r][c] = keep;
    }
    return { N, br, bc, sol, puz, count };
  }

  function sudoku(rng, level) {
    const [br, bc, blanks] = [[2, 2, 6], [2, 2, 9], [2, 3, 18]][level];
    const N = br * bc;
    const games = [makeSudoku(rng, br, bc, blanks), makeSudoku(rng, br, bc, blanks)];
    const table = (g, grid, cls, given) => `<table class="sdk s${N} ${cls}">${grid.map((row, r) =>
      `<tr>${row.map((v, c) => `<td class="${r && r % br === 0 ? 'bt ' : ''}${c && c % bc === 0 ? 'bl ' : ''}${given && !given[r][c] ? 'fill' : ''}">${v || ''}</td>`).join('')}</tr>`).join('')}</table>`;
    return {
      title: '숫자 퍼즐',
      inst: `가로줄, 세로줄, 굵은 선으로 묶인 칸마다 1부터 ${N}까지의 숫자가 한 번씩만 들어가도록 빈칸을 채워 보세요.`,
      body: `<div class="sdk-wrap">${games.map((g, i) => `<div class="sdk-item"><span class="n">${num(i)}</span>${table(g, g.puz, '', null)}</div>`).join('')}</div>`,
      answer: `<div class="ans-fig">${games.map((g, i) => `<div><b>${num(i)}.</b>${table(g, g.sol, 'mini', g.puz)}</div>`).join('')}</div>`,
      check: games
    };
  }

  /* ---------- 손 · 색칠 ---------- */
  function copyDraw(rng, level) {
    const g = [4, 5, 6][level], steps = [6, 9, 13][level];
    const key = (a, b) => {
      const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a];
      return p.join(',') + '-' + q.join(',');
    };
    const pattern = () => {
      for (let attempt = 0; attempt < 200; attempt++) {
        let p = [rng.int(0, g - 1), rng.int(0, g - 1)];
        const segs = [], used = new Set();
        for (let i = 0; i < steps; i++) {
          const opts = [];
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const q = [p[0] + dx, p[1] + dy];
            if (q[0] < 0 || q[1] < 0 || q[0] >= g || q[1] >= g || used.has(key(p, q))) continue;
            if (dx && dy && used.has(key([p[0] + dx, p[1]], [p[0], p[1] + dy]))) continue; // 대각선끼리 엇갈리지 않게
            opts.push(q);
          }
          if (!opts.length) break;
          const q = rng.pick(opts);
          used.add(key(p, q));
          segs.push([p, q]);
          p = q;
        }
        if (segs.length === steps) return segs;
      }
      return [];
    };
    const gap = 100 / g, pos = i => f(gap / 2 + i * gap);
    const panel = segs => {
      let s = '<svg viewBox="0 0 100 100" class="dots" role="img" aria-label="점판"><rect x="1" y="1" width="98" height="98" rx="4" fill="#fff" stroke="#8a8a8a" stroke-width="0.6"/>';
      for (const [a, b] of segs) s += `<line x1="${pos(a[0])}" y1="${pos(a[1])}" x2="${pos(b[0])}" y2="${pos(b[1])}" stroke="#111" stroke-width="1.9" stroke-linecap="round"/>`;
      for (let x = 0; x < g; x++) for (let y = 0; y < g; y++) s += `<circle cx="${pos(x)}" cy="${pos(y)}" r="1.8" fill="#111"/>`;
      return s + '</svg>';
    };
    const pats = [pattern(), pattern()];
    return {
      title: '따라 그리기',
      inst: '왼쪽 그림과 똑같이 오른쪽 점판에 선을 그어 보세요.',
      body: `<div class="copy">${pats.map((p, i) =>
        `<div class="copy-pair"><span class="n">${num(i)}</span>${panel(p)}<span class="copy-arrow">→</span>${panel([])}</div>`).join('')}</div>`,
      answer: '',
      check: { g, steps, pats }
    };
  }

  function mandala(rng, level) {
    const n = rng.pick([[6, 8], [8, 10, 12], [12, 16]][level]);
    const rings = [2, 3, 4][level];
    const P = (r, a) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
    const inner = 17, outer = 93, w = Math.PI / n;
    const petal = (r1, r2, a) => {
      const rm = ((r1 + r2) / 2) * 1.1;
      return `<path d="M${P(r1, a - w)}Q${P(rm, a - w * 0.9)} ${P(r2, a)}Q${P(rm, a + w * 0.9)} ${P(r1, a + w)}Z"/>`;
    };
    let s = '<circle r="97.5"/><circle r="93"/>', last = '';
    for (let i = rings; i >= 1; i--) {
      const r1 = inner + ((outer - inner) * (i - 1)) / rings, r2 = inner + ((outer - inner) * i) / rings, rm = (r1 + r2) / 2;
      let type;
      do { type = rng.pick(['petal', 'petal', 'diamond', 'circle', 'cells']); } while (type === last);
      last = type;
      const off = (rng.chance(0.5) ? w : 0) - Math.PI / 2;
      if (type === 'petal' && level > 0 && rng.chance(0.6)) for (let k = 0; k < n; k++) s += petal(r1, r2, off + w + k * 2 * w);
      for (let k = 0; k < n; k++) {
        const a = off + k * 2 * w;
        if (type === 'petal') s += petal(r1, r2, a);
        else if (type === 'diamond') s += `<path d="M${P(r1, a)}L${P(rm, a - w * 0.75)}L${P(r2, a)}L${P(rm, a + w * 0.75)}Z"/>`;
        else if (type === 'circle') s += `<circle cx="${f(rm * Math.cos(a))}" cy="${f(rm * Math.sin(a))}" r="${f(Math.max(1.5, Math.min((r2 - r1) / 2 - 0.8, rm * Math.sin(w) - 0.8)))}"/>`;
        else s += `<path d="M${P(r1, a)}L${P(r2, a)}"/>`;
      }
      s += `<circle r="${f(r1)}"/>`;
    }
    for (let k = 0; k < n; k++) {
      const a = k * 2 * w - Math.PI / 2;
      s += `<path d="M0 0Q${P(inner * 0.72, a - w)} ${P(inner, a)}Q${P(inner * 0.72, a + w)} 0 0Z"/>`;
    }
    s += '<circle r="3.6"/>';
    return {
      title: '색칠하기',
      inst: '좋아하는 색으로 칸마다 자유롭게 칠해 보세요.',
      body: `<svg viewBox="-100 -100 200 200" class="mandala" role="img" aria-label="색칠 그림"><g fill="#fff" stroke="#111" stroke-width="${[1, 0.85, 0.7][level]}" stroke-linejoin="round">${s}</g></svg>`,
      answer: '',
      check: { n, rings }
    };
  }

  /* ---------- 등록 ---------- */
  OH.levels = ['쉬움', '보통', '어려움'];
  OH.categories = [
    { id: 'num', name: '숫자 · 계산' },
    { id: 'word', name: '말 · 글' },
    { id: 'focus', name: '집중 · 관찰' },
    { id: 'life', name: '날짜 · 생활' },
    { id: 'hand', name: '손 · 색칠' }
  ];
  OH.activities = [
    { id: 'calc', cat: 'num', name: '덧셈 · 뺄셈', make: calc },
    { id: 'sequence', cat: 'num', name: '빠진 숫자', make: sequence },
    { id: 'money', cat: 'num', name: '돈 세기', make: money },
    { id: 'wordsearch', cat: 'word', name: '낱말 찾기', make: wordSearch },
    { id: 'chosung', cat: 'word', name: '초성 퀴즈', make: chosungQuiz },
    { id: 'proverb', cat: 'word', name: '속담 완성', make: proverb },
    { id: 'odd', cat: 'focus', name: '다른 글자 찾기', make: oddOne },
    { id: 'maze', cat: 'focus', name: '미로 찾기', make: maze },
    { id: 'sudoku', cat: 'focus', name: '숫자 퍼즐', make: sudoku },
    { id: 'date', cat: 'life', name: '오늘 날짜', make: dateSheet },
    { id: 'clock', cat: 'life', name: '시계 보기', make: clock },
    { id: 'copy', cat: 'hand', name: '따라 그리기', make: copyDraw },
    { id: 'mandala', cat: 'hand', name: '색칠하기', make: mandala }
  ];
  OH._internal = { countWord, chosung, WORDS, PROVERBS };
})(typeof window !== 'undefined' ? window : globalThis);
