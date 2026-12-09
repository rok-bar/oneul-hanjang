/* 방문 · 인쇄 · '기관용 기능이 필요해요' 횟수만 익명으로 센다.
   쿠키를 쓰지 않고 개인정보를 보내지 않는다. 세는 데 실패해도 사이트 동작에는 영향이 없다.
   숫자 확인: https://abacus.jasoncameron.dev/get/oneul-hanjang/<키>
   키: visit, print, want / 날짜별 visit-20261209 / 들어온 페이지별 visit-p-home, visit-p-maze */
(function () {
  'use strict';
  // 로컬 미리보기와 '추적 안 함'을 켠 브라우저는 세지 않는다. 화면 동작은 그대로 둔다.
  var counting = location.hostname === 'rok-bar.github.io' && navigator.doNotTrack !== '1';

  var BASE = 'https://abacus.jasoncameron.dev/hit/oneul-hanjang/';
  var maker = document.querySelector('.maker');
  var page = (maker && maker.dataset.acts) || 'home';

  function day() { // 한국 날짜 YYYYMMDD
    return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  }
  function hit(key) {
    if (!counting) return;
    try {
      fetch(BASE + key, { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(function () {});
    } catch (e) { /* 세지 못해도 그냥 둔다 */ }
  }
  function count(name) {
    hit(name);
    hit(name + '-' + day());
    hit(name + '-p-' + page);
  }
  function recall(store, key) { try { return store.getItem(key) === '1'; } catch (e) { return false; } }
  function remember(store, key) { try { store.setItem(key, '1'); } catch (e) { /* 저장이 막혀 있으면 넘어간다 */ } }

  // 방문: 사람이 화면을 실제로 움직였을 때, 한 번 들어와 있는 동안 한 번만 센다 (검색 로봇 제외).
  var signals = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'];
  function visit() {
    signals.forEach(function (s) { removeEventListener(s, visit, true); });
    if (recall(sessionStorage, 'oh-seen')) return;
    remember(sessionStorage, 'oh-seen');
    count('visit');
  }
  if (!recall(sessionStorage, 'oh-seen')) {
    signals.forEach(function (s) { addEventListener(s, visit, { capture: true, passive: true }); });
  }

  // 인쇄: 인쇄 창이 열릴 때마다 센다 (버튼, Ctrl+P 모두).
  addEventListener('beforeprint', function () { count('print'); });

  // '이 기능이 필요해요': 브라우저마다 한 번만 센다.
  var want = document.querySelector('[data-want]');
  if (want) {
    var thanks = document.querySelector('[data-want-done]');
    var done = function () { want.disabled = true; if (thanks) thanks.hidden = false; };
    if (recall(localStorage, 'oh-want')) done();
    want.addEventListener('click', function () {
      if (!recall(localStorage, 'oh-want')) { remember(localStorage, 'oh-want'); count('want'); }
      done();
    });
  }
})();
