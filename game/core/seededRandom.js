// seededRandom.js — one deterministic dice, for the whole run.
// Every random draw in the game comes from the run's seeded RNG: site
// layout, rival gains, storm picks, comet drift. Same seed, same run —
// which is what makes the 500-run balance sim meaningful and the staged
// shots reproducible. The API is the probed one: next, range, int, pick,
// chance, shuffle, plus a string hasher so a seed can be a word.
(function registerSeededRandom(BOB) {
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    var h = 2166136261;
    var s = String(str);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hash2D(x, y) {
    var h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    h = (h ^ (h >> 13)) * 1274126177;
    h = (h ^ (h >> 16)) >>> 0;
    return h / 4294967295;
  }

  function createRng(seed) {
    var numeric = typeof seed === 'number' ? seed : hashString(seed);
    var nextFn = mulberry32(numeric);
    return {
      seed: numeric,
      next: function () { return nextFn(); },
      range: function (min, max) { return min + nextFn() * (max - min); },
      int: function (min, max) { return Math.floor(min + nextFn() * (max - min + 1)); },
      pick: function (arr) { return arr[Math.floor(nextFn() * arr.length)]; },
      chance: function (p) { return nextFn() < p; },
      shuffle: function (arr) {
        var out = arr.slice();
        for (var i = out.length - 1; i > 0; i--) {
          var j = Math.floor(nextFn() * (i + 1));
          var tmp = out[i];
          out[i] = out[j];
          out[j] = tmp;
        }
        return out;
      }
    };
  }

  BOB.register('SeededRandom', {
    createRng: createRng,
    hashString: hashString,
    hash2D: hash2D,
    mulberry32: mulberry32
  });
  BOB.Random = BOB.SeededRandom;
})(window.BOB);
