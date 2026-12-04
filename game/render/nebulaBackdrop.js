(function (BOB) {
  'use strict';

  var nebulaCanvas = null;

  function buildNebulaCanvas() {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    var lw = 320;
    var lh = 180;
    var low = document.createElement('canvas');
    low.width = lw;
    low.height = lh;
    var lctx = low.getContext('2d');
    var img = lctx.createImageData(lw, lh);
    var data = img.data;

    for (var y = 0; y < lh; y++) {
      var ny = y / lh;
      for (var x = 0; x < lw; x++) {
        var nx = x / lw;

        // Multi-octave organic cosmic nebula clouds + filament ridges
        var n1 = BOB.Random.fbm2D(nx * 3.6 + 1.4, ny * 2.5 + 0.8, 4, 19);
        var n2 = BOB.Random.fbm2D(nx * 7.2 + n1 * 1.6, ny * 5.0 - n1 * 1.3, 4, 53);
        var ridge = 1.0 - Math.abs(n2 * 2.0 - 1.0);
        ridge = ridge * ridge * ridge;

        // Deep cosmic indigo-sapphire pockets contrasting with luminous teal & gold nebula streams
        var dxStar = (nx - 0.88) * 1.45;
        var dyStar = (ny - 0.24) * 1.15;
        var starGlow = Math.exp(-(dxStar * dxStar + dyStar * dyStar) * 3.6);

        // Sweeping luminous teal-cyan nebula river curving diagonally across space
        var bandDist = Math.abs(ny - (0.72 - nx * 0.44 + (n1 - 0.5) * 0.28));
        var tealRibbon = Math.exp(-bandDist * bandDist * 11.5);

        // Secondary twilight violet-indigo cosmic dust lane in upper-left & lower-center
        var deepPocket = Math.max(0, 1.0 - (tealRibbon * 0.8 + starGlow * 0.9 + ridge * 0.5));

        // Rich cosmic color palette: starry sapphire-teal base + luminous turquoise nebula + warm gold lantern wash
        var r = 28 + nx * 30 + n1 * 38 + ridge * 60 + starGlow * 172 + tealRibbon * 34 - deepPocket * 3;
        var g = 58 + nx * 36 + n1 * 64 + ridge * 82 + starGlow * 128 + tealRibbon * 110;
        var b = 90 + (1 - nx * 0.25) * 56 + n1 * 62 + ridge * 72 + starGlow * 48 + tealRibbon * 98;

        // Fine organic stardust grain
        var grain = (BOB.Random.hash2D(x, y, 911) - 0.5) * 10;

        var idx = (y * lw + x) * 4;
        data[idx] = BOB.Math2D.clamp(Math.round(r + grain), 14, 255);
        data[idx + 1] = BOB.Math2D.clamp(Math.round(g + grain), 30, 255);
        data[idx + 2] = BOB.Math2D.clamp(Math.round(b + grain), 52, 255);
        data[idx + 3] = 255;
      }
    }
    lctx.putImageData(img, 0, 0);

    var full = document.createElement('canvas');
    full.width = W;
    full.height = H;
    var ctx = full.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(low, 0, 0, W, H);

    // Rich cosmic nebula plumes (teal, sapphire, and localized warm amber near the lantern star)
    var sweeps = [
      { x: 1120, y: 175, r: 340, c0: 'rgba(255, 206, 110, 0.36)', c1: 'rgba(245, 165, 58, 0.12)' },
      { x: 580, y: 450, r: 420, c0: 'rgba(64, 188, 186, 0.24)', c1: 'rgba(22, 98, 112, 0.08)' },
      { x: 240, y: 240, r: 380, c0: 'rgba(54, 96, 168, 0.24)', c1: 'rgba(20, 48, 98, 0.06)' },
      { x: 900, y: 580, r: 360, c0: 'rgba(56, 148, 162, 0.20)', c1: 'rgba(18, 62, 84, 0.06)' }
    ];

    for (var i = 0; i < sweeps.length; i++) {
      var sw = sweeps[i];
      var g = ctx.createRadialGradient(sw.x, sw.y, 12, sw.x, sw.y, sw.r);
      g.addColorStop(0, sw.c0);
      g.addColorStop(0.52, sw.c1);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Painterly ionized space filaments (crisp cosmic gas strands, never muddy wash)
    var rng = BOB.Random.createRng(7709);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (var f = 0; f < 18; f++) {
      var sx = rng.range(-60, W * 0.65);
      var sy = rng.range(140, H - 30);
      var ex = sx + rng.range(340, 720);
      var ey = sy - rng.range(80, 260);
      var cx1 = (sx + ex) * 0.45 + rng.range(-130, 130);
      var cy1 = (sy + ey) * 0.5 + rng.range(-90, 90);

      ctx.strokeStyle =
        f % 4 === 0
          ? 'rgba(255, 206, 118, 0.12)'
          : f % 2 === 0
          ? 'rgba(84, 214, 212, 0.14)'
          : 'rgba(126, 168, 238, 0.12)';
      ctx.lineWidth = rng.range(10, 32);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx1, cy1, ex, ey);
      ctx.stroke();
    }
    ctx.restore();

    return full;
  }

  function init() {
    if (typeof document === 'undefined') return;
    nebulaCanvas = buildNebulaCanvas();
  }

  function render(ctx, state) {
    if (!nebulaCanvas) init();
    if (nebulaCanvas) {
      var ox = BOB.Math2D.clamp(-state.camera.x * 0.015, -18, 18);
      var oy = BOB.Math2D.clamp(-state.camera.y * 0.015, -12, 12);
      ctx.drawImage(nebulaCanvas, ox - 20, oy - 14, BOB.CONST.VIEW_W + 40, BOB.CONST.VIEW_H + 28);
    }

    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    if (sys.currentFogTier >= 4) {
      var tintAlpha = sys.currentFogTier === 5 ? 0.14 : 0.08;
      ctx.fillStyle = 'rgba(12, 46, 54, ' + tintAlpha + ')';
      ctx.fillRect(0, 0, BOB.CONST.VIEW_W, BOB.CONST.VIEW_H);
    }
  }

  BOB.register('NebulaBackdrop', {
    init: init,
    render: render
  });
})(window.BOB);
