/* 오늘한장 — 시드 기반 난수. 같은 시드면 같은 활동지가 나온다. */
(function (global) {
  'use strict';
  const OH = (global.OH = global.OH || {});

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  OH.makeRng = function (seed) {
    const next = mulberry32(seed >>> 0);
    const rng = {
      next,
      int: (min, max) => min + Math.floor(next() * (max - min + 1)),
      pick: arr => arr[Math.floor(next() * arr.length)],
      chance: p => next() < p,
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      sample: (arr, n) => rng.shuffle(arr).slice(0, n)
    };
    return rng;
  };
})(typeof window !== 'undefined' ? window : globalThis);
