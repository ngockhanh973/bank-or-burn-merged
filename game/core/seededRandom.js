(function (BOB) {
  'use strict';

  function createRng(seed) {
    var state = (seed >>> 0) || 13374209;
    function next() {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    return {
      seed: seed,
      next: next,
      range: function (min, max) {
        return min + (max - min) * next();
      },
      int: function (min, max) {
        return Math.floor(min + (max - min + 1) * next());
      },
      pick: function (arr) {
        return arr[Math.floor(next() * arr.length)];
      },
      chance: function (p) {
        return next() < p;
      },
      shuffle: function (arr) {
        var copy = arr.slice();
        for (var i = copy.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1));
          var tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }
    };
  }

  function hash2D(ix, iy, seed) {
    var n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed || 101, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function noise2D(x, y, seed) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = smooth(x - ix);
    var fy = smooth(y - iy);
    var v00 = hash2D(ix, iy, seed);
    var v10 = hash2D(ix + 1, iy, seed);
    var v01 = hash2D(ix, iy + 1, seed);
    var v11 = hash2D(ix + 1, iy + 1, seed);
    var nx0 = v00 + (v10 - v00) * fx;
    var nx1 = v01 + (v11 - v01) * fx;
    return nx0 + (nx1 - nx0) * fy;
  }

  function fbm2D(x, y, octaves, seed) {
    var total = 0;
    var amp = 0.5;
    var freq = 1;
    var norm = 0;
    var oct = octaves || 4;
    for (var i = 0; i < oct; i++) {
      total += noise2D(x * freq, y * freq, (seed || 7) + i * 31) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return total / (norm || 1);
  }

  BOB.register('Random', {
    createRng: createRng,
    hash2D: hash2D,
    noise2D: noise2D,
    fbm2D: fbm2D
  });
})(window.BOB);
