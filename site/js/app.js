/* 오늘한장 — 화면: 활동 고르기 → 미리보기 → 인쇄 */
(function () {
  'use strict';
  const { activities, categories, levels, makeRng } = window.OH;
  const $ = sel => document.querySelector(sel);
  const MM = 96 / 25.4;

  const state = {
    selected: new Set(['calc', 'wordsearch', 'proverb', 'maze', 'date']),
    level: 1,
    copies: 1,
    answers: true
  };

  // 주소로 바로 열기: ?acts=all | calc,maze  &level=0~2  &copies=1~5
  const params = new URLSearchParams(location.search);
  // 활동별 안내 페이지는 <section class="maker" data-acts="maze"> 로 기본 활동을 정한다.
  const preset = params.get('acts') || document.querySelector('.maker').dataset.acts;
  if (preset) {
    const v = preset;
    const ids = v === 'all' ? activities.map(a => a.id) : v.split(',').filter(id => activities.some(a => a.id === id));
    if (ids.length) state.selected = new Set(ids);
  }
  if (/^[012]$/.test(params.get('level') || '')) state.level = +params.get('level');
  if (/^[1-5]$/.test(params.get('copies') || '')) state.copies = +params.get('copies');

  const els = {
    picker: $('#picker'),
    sheets: $('#sheets'),
    preview: $('#preview'),
    summary: $('#summary'),
    copies: $('#copies'),
    answers: $('#answers'),
    prints: [...document.querySelectorAll('[data-print]')],
    again: $('#again'),
    empty: $('#empty')
  };

  /* ----- 활동 고르기 ----- */
  els.picker.innerHTML = categories.map(cat => {
    const items = activities.filter(a => a.cat === cat.id);
    return `<div class="pick-group"><span class="pick-label">${cat.name}</span><div class="chips">${items.map(a =>
      `<label class="chip"><input type="checkbox" name="act" value="${a.id}"${state.selected.has(a.id) ? ' checked' : ''}><span>${a.name}</span></label>`).join('')}</div></div>`;
  }).join('');

  const syncChecks = () => {
    els.picker.querySelectorAll('input[name="act"]').forEach(inp => { inp.checked = state.selected.has(inp.value); });
  };

  els.picker.addEventListener('change', e => {
    if (e.target.name !== 'act') return;
    if (e.target.checked) state.selected.add(e.target.value); else state.selected.delete(e.target.value);
    generate();
  });

  document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    const kind = btn.dataset.preset;
    if (kind === 'all') state.selected = new Set(activities.map(a => a.id));
    else if (kind === 'none') state.selected = new Set();
    else {
      // 골고루: 영역마다 하나씩 무작위로
      state.selected = new Set(categories.map(cat => {
        const items = activities.filter(a => a.cat === cat.id);
        return items[Math.floor(Math.random() * items.length)].id;
      }));
    }
    syncChecks();
    generate();
  }));

  document.querySelectorAll('input[name="level"]').forEach(inp => {
    inp.checked = +inp.value === state.level;
    inp.addEventListener('change', () => {
      state.level = +inp.value;
      generate();
    });
  });
  els.copies.value = state.copies;

  const setCopies = v => {
    state.copies = Math.max(1, Math.min(5, v | 0 || 1));
    els.copies.value = state.copies;
    generate();
  };
  els.copies.addEventListener('change', () => setCopies(+els.copies.value));
  $('#copies-minus').addEventListener('click', () => setCopies(state.copies - 1));
  $('#copies-plus').addEventListener('click', () => setCopies(state.copies + 1));

  els.answers.addEventListener('change', () => { state.answers = els.answers.checked; render(); });
  els.again.addEventListener('click', generate);
  els.prints.forEach(btn => btn.addEventListener('click', () => window.print()));

  /* ----- 활동지 만들기 ----- */
  const catName = id => categories.find(c => c.id === id).name;

  function sheetHtml(s, serial) {
    return `<section class="sheet" aria-label="${s.no}번 활동지: ${s.out.title}">
      <header class="sheet-head">
        <div><span class="sheet-cat">${catName(s.act.cat)}</span><h3>${s.out.title}</h3></div>
        <div class="sheet-meta"><span>이름 <i class="w1"></i></span><span>날짜 <i class="w0"></i>월 <i class="w0"></i>일</span></div>
      </header>
      <p class="sheet-inst">${s.out.inst}</p>
      <div class="sheet-body act-${s.act.id}">${s.out.body}</div>
      <footer class="sheet-foot"><span>오늘한장</span><span>${s.no}번 · ${levels[state.level]} · ${serial}</span></footer>
    </section>`;
  }

  // 정답 블록의 실제 높이를 재서 A4 한 장에 들어갈 만큼씩 나눈다.
  function paginate(blocks) {
    const probe = document.createElement('div');
    probe.className = 'ans-probe';
    probe.innerHTML = blocks.join('');
    document.body.appendChild(probe);
    const limit = 232 * MM;
    const pages = [[]];
    let used = 0;
    [...probe.children].forEach((el, i) => {
      const h = el.offsetHeight;
      if (used + h > limit && pages[pages.length - 1].length) { pages.push([]); used = 0; }
      pages[pages.length - 1].push(blocks[i]);
      used += h;
    });
    probe.remove();
    return pages;
  }

  function answerHtml(sheets, serial) {
    const blocks = sheets.filter(s => s.out.answer).map(s =>
      `<div class="ans-block"><h4>${s.no}번 · ${s.out.title}</h4>${s.out.answer}</div>`);
    if (!blocks.length) return [];
    const pages = paginate(blocks);
    return pages.map((page, i) => `<section class="sheet answers" aria-label="정답지 ${i + 1}">
      <header class="sheet-head">
        <div><span class="sheet-cat">선생님용</span><h3>정답</h3></div>
        <div class="sheet-meta"><span>${levels[state.level]} · ${serial}</span></div>
      </header>
      <div class="sheet-body">${page.join('')}</div>
      <footer class="sheet-foot"><span>오늘한장</span><span>정답 ${i + 1} / ${pages.length}</span></footer>
    </section>`);
  }

  function generate() {
    const picked = activities.filter(a => state.selected.has(a.id));
    const has = picked.length > 0;
    els.empty.hidden = has;
    els.prints.forEach(btn => { btn.disabled = !has; });
    els.again.disabled = !has;
    if (!has) {
      current = null;
      els.sheets.innerHTML = '';
      els.summary.textContent = '활동을 하나 이상 골라 주세요.';
      return;
    }
    const master = (Math.random() * 4294967296) >>> 0;
    const serial = master.toString(36).toUpperCase().padStart(7, '0').slice(-5);
    const today = new Date();
    const sheets = [];
    picked.forEach(act => {
      for (let k = 0; k < state.copies; k++) {
        const no = sheets.length + 1;
        const rng = makeRng((master ^ Math.imul(no, 0x9e3779b1)) >>> 0);
        sheets.push({ no, act, out: act.make(rng, state.level, { date: today }) });
      }
    });
    current = { sheets, serial };
    render();
  }

  // 만들어 둔 문제를 화면에 그린다. 글꼴이 늦게 도착하면 정답지 쪽 나눔이 달라질 수 있어 다시 부른다.
  let current = null;
  function render() {
    if (!current) return;
    const { sheets, serial } = current;
    const answerPages = state.answers ? answerHtml(sheets, serial) : [];
    els.sheets.innerHTML = sheets.map(s => sheetHtml(s, serial)).join('') + answerPages.join('');
    els.summary.textContent = `활동지 ${sheets.length}장` + (answerPages.length ? ` + 정답지 ${answerPages.length}장` : '') + ` · ${levels[state.level]}`;
    fit();
  }
  if (document.fonts) {
    document.fonts.ready.then(render);
    document.fonts.addEventListener('loadingdone', render);
  }

  /* ----- 미리보기를 화면 너비에 맞춘다 (인쇄할 때는 CSS 가 원래 크기로 되돌린다) ----- */
  function fit() {
    const pad = parseFloat(getComputedStyle(els.preview).paddingLeft) * 2;
    const room = els.preview.clientWidth - pad;
    els.sheets.style.zoom = Math.max(0.2, Math.min(1, room / (210 * MM))).toFixed(3);
  }
  window.addEventListener('resize', fit);

  window.OH.generate = generate;
  generate();
})();
