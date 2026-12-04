(function (BOB) {
  'use strict';

  var cache = Object.create(null);

  function hexToRgb(hex) {
    var h = (hex || '#3A7C89').replace('#', '');
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbStr(c, delta, alpha) {
    var r = BOB.Math2D.clamp(Math.round(c.r + delta), 0, 255);
    var g = BOB.Math2D.clamp(Math.round(c.g + delta), 0, 255);
    var b = BOB.Math2D.clamp(Math.round(c.b + delta), 0, 255);
    return alpha !== undefined ? 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')' : 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function paintPlanetSphere(sys) {
    var size = 340;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var cx = size * 0.5;
    var cy = size * 0.5;
    var R = 96;
    var rng = BOB.Random.createRng(sys.seedOffset * 19 + 7);
    var base = hexToRgb(sys.primaryColor);
    var acc = hexToRgb(sys.accentColor);
    var arch = BOB.WorldArchetypes.getArchetype(sys.archetype);

    // Back ring half for ringed giant
    if (arch.hasRings) {
      drawRings(ctx, cx, cy, R, acc, base, true);
    }

    // Soft atmospheric corona behind sphere
    var halo = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.42);
    halo.addColorStop(0, arch.atmoColor);
    halo.addColorStop(0.55, rgbStr(acc, 0, 0.16));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.42, 0, Math.PI * 2);
    ctx.fill();

    // Clip to planet disc for painterly surface features
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    // Base lit sphere gradient (light coming from upper-right lantern star)
    var lit = ctx.createRadialGradient(cx + R * 0.36, cy - R * 0.36, R * 0.12, cx - R * 0.12, cy + R * 0.16, R * 1.18);
    lit.addColorStop(0, rgbStr(base, 58));
    lit.addColorStop(0.5, rgbStr(base, 6));
    lit.addColorStop(0.86, rgbStr(base, -44));
    lit.addColorStop(1, rgbStr(base, -68));
    ctx.fillStyle = lit;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // Distinct archetype details (NEVER plain flat dots)
    if (sys.archetype === 'ringed_giant') {
      for (var b = 0; b < 11; b++) {
        var by = cy - R + (b + 0.5) * ((R * 2) / 11);
        var bh = 9 + rng.range(4, 13);
        ctx.fillStyle = b % 2 === 0 ? rgbStr(acc, 10, 0.32) : rgbStr(base, -26, 0.36);
        ctx.beginPath();
        ctx.ellipse(cx, by, R * 1.12, bh * 0.62, -0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Great swirling storm oval
      ctx.fillStyle = rgbStr(acc, 35, 0.58);
      ctx.beginPath();
      ctx.ellipse(cx + 22, cy + 16, 22, 11, -0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (sys.archetype === 'lava_world') {
      // Dark volcanic crust plates + glowing incandescent magma cracks
      for (var m = 0; m < 18; m++) {
        var sx = cx + rng.range(-R * 0.85, R * 0.85);
        var sy = cy + rng.range(-R * 0.85, R * 0.85);
        ctx.strokeStyle = m % 3 === 0 ? '#FFE18D' : '#FF6B35';
        ctx.lineWidth = m % 3 === 0 ? 2.6 : 1.9;
        ctx.shadowColor = '#FF5522';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (var seg = 0; seg < 4; seg++) {
          sx += rng.range(-26, 26);
          sy += rng.range(-22, 22);
          ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    } else if (sys.archetype === 'ocean_world') {
      // Swirling sunlit ocean currents, teal shoal patches, and cream cloud bands
      for (var w = 0; w < 16; w++) {
        var wy = cy - R * 0.78 + w * 10;
        ctx.strokeStyle = w % 3 === 0 ? 'rgba(242, 232, 213, 0.42)' : rgbStr(acc, 20, 0.34);
        ctx.lineWidth = w % 3 === 0 ? 5.5 : 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - R * 0.9, wy);
        ctx.bezierCurveTo(cx - R * 0.25, wy - 12, cx + R * 0.25, wy + 12, cx + R * 0.9, wy - 4);
        ctx.stroke();
      }
      // Sunlit golden specular shimmer on sea surface
      var spec = ctx.createRadialGradient(cx + 32, cy - 28, 2, cx + 32, cy - 28, 36);
      spec.addColorStop(0, 'rgba(255, 240, 195, 0.65)');
      spec.addColorStop(1, 'rgba(255, 240, 195, 0)');
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.arc(cx + 32, cy - 28, 36, 0, Math.PI * 2);
      ctx.fill();
    } else if (sys.archetype === 'ice_orb') {
      // Crystalline fracture facets & frosty ridge highlights
      for (var f = 0; f < 14; f++) {
        var fx = cx + rng.range(-R * 0.75, R * 0.75);
        var fy = cy + rng.range(-R * 0.75, R * 0.75);
        var fr = rng.range(18, 38);
        ctx.fillStyle = f % 2 === 0 ? 'rgba(235, 252, 255, 0.24)' : 'rgba(92, 185, 208, 0.24)';
        ctx.beginPath();
        ctx.moveTo(fx, fy - fr * 0.6);
        ctx.lineTo(fx + fr * 0.8, fy);
        ctx.lineTo(fx + fr * 0.2, fy + fr * 0.65);
        ctx.lineTo(fx - fr * 0.65, fy + fr * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else {
      // Dead moon: countable, rim-lit shaded impact craters
      for (var cr = 0; cr < 13; cr++) {
        var crx = cx + rng.range(-R * 0.68, R * 0.68);
        var cry = cy + rng.range(-R * 0.68, R * 0.68);
        var crr = rng.range(7, 21);
        ctx.fillStyle = 'rgba(18, 28, 34, 0.36)';
        ctx.beginPath();
        ctx.arc(crx - 2, cry + 2, crr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgbStr(base, -18, 0.75);
        ctx.beginPath();
        ctx.arc(crx, cry, crr * 0.88, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(242, 232, 213, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(crx, cry, crr * 0.92, -Math.PI * 0.75, Math.PI * 0.15);
        ctx.stroke();
      }
    }

    // Terminator shading & sunlit atmospheric rim arc
    var shade = ctx.createRadialGradient(cx + R * 0.48, cy - R * 0.44, R * 0.35, cx, cy, R * 1.05);
    shade.addColorStop(0, 'rgba(255, 235, 185, 0.14)');
    shade.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(8, 22, 30, 0.64)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    ctx.strokeStyle = 'rgba(255, 232, 175, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 1.5, -Math.PI * 0.65, Math.PI * 0.18);
    ctx.stroke();

    ctx.restore();

    // Front ring half passing over sphere
    if (arch.hasRings) {
      drawRings(ctx, cx, cy, R, acc, base, false);
    }

    return c;
  }

  function drawRings(ctx, cx, cy, R, acc, base, backHalf) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);
    ctx.scale(1, 0.32);

    var startA = backHalf ? Math.PI : 0;
    var endA = backHalf ? Math.PI * 2 : Math.PI;
    var bands = [
      { r: R * 1.28, w: 9, color: rgbStr(acc, 18, 0.46) },
      { r: R * 1.44, w: 13, color: rgbStr(acc, 35, 0.62) },
      { r: R * 1.60, w: 5, color: rgbStr(base, 40, 0.34) },
      { r: R * 1.72, w: 8, color: rgbStr(acc, 10, 0.44) }
    ];

    for (var i = 0; i < bands.length; i++) {
      ctx.strokeStyle = bands[i].color;
      ctx.lineWidth = bands[i].w;
      ctx.beginPath();
      ctx.arc(0, 0, bands[i].r, startA, endA);
      ctx.stroke();
    }
    ctx.restore();
  }

  function getForSystem(sys) {
    if (typeof document === 'undefined') return null;
    if (!cache[sys.id]) {
      cache[sys.id] = paintPlanetSphere(sys);
    }
    return cache[sys.id];
  }

  function warmAll() {
    if (typeof document === 'undefined') return;
    var defs = BOB.SystemsCatalog.createRunSystems();
    // Warm first 6 systems immediately; rest lazily cached on entry
    for (var i = 0; i < Math.min(6, defs.length); i++) {
      getForSystem(defs[i]);
    }
  }

  BOB.register('WorldTextureCache', {
    getForSystem: getForSystem,
    warmAll: warmAll
  });
})(window.BOB);
