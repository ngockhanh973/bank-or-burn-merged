(function (BOB) {
  'use strict';

  var puffs = {};

  function buildCloudPuff(size, innerRgba, midRgba, outerRgba, seed) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var cx = size * 0.5;
    var cy = size * 0.5;
    var rng = BOB.Random.createRng(seed);

    // Layer 18 soft painterly overlapping cloud lobes for volumetric texture (zero flat circles)
    for (var i = 0; i < 18; i++) {
      var a = rng.range(0, Math.PI * 2);
      var rDist = rng.range(0, size * 0.24);
      var lx = cx + Math.cos(a) * rDist;
      var ly = cy + Math.sin(a) * rDist;
      var rad = rng.range(size * 0.16, size * 0.34);

      var g = ctx.createRadialGradient(lx, ly, rad * 0.08, lx, ly, rad);
      g.addColorStop(0, innerRgba);
      g.addColorStop(0.55, midRgba);
      g.addColorStop(1, outerRgba);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  function init() {
    if (typeof document === 'undefined') return;
    puffs.teal = buildCloudPuff(
      256,
      'rgba(48, 138, 136, 0.28)',
      'rgba(21, 78, 82, 0.16)',
      'rgba(14, 58, 58, 0)',
      4101
    );
    puffs.deepTeal = buildCloudPuff(
      256,
      'rgba(24, 92, 96, 0.34)',
      'rgba(14, 58, 58, 0.18)',
      'rgba(10, 38, 42, 0)',
      4202
    );
    puffs.seafoam = buildCloudPuff(
      256,
      'rgba(86, 174, 166, 0.24)',
      'rgba(34, 108, 108, 0.12)',
      'rgba(14, 58, 58, 0)',
      4303
    );
    puffs.coralWall = buildCloudPuff(
      256,
      'rgba(228, 87, 46, 0.42)',
      'rgba(145, 58, 46, 0.22)',
      'rgba(14, 58, 58, 0)',
      4404
    );
    puffs.wallBody = buildCloudPuff(
      256,
      'rgba(22, 62, 68, 0.54)',
      'rgba(16, 44, 54, 0.32)',
      'rgba(14, 58, 58, 0)',
      4505
    );
  }

  function getPuff(name) {
    return puffs[name] || puffs.teal || null;
  }

  BOB.register('FogShaderCanvas', {
    init: init,
    getPuff: getPuff
  });
})(window.BOB);
