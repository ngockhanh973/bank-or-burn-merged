(function (BOB) {
  'use strict';

  var layers = null;

  function buildStars() {
    var rng = BOB.Random.createRng(9092026);
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    var palette = ['#FFFFFF', '#FFF4D6', '#C4F4FF', '#FFE39E', '#B4D6FF', '#FFFFFF'];

    var far = [];
    for (var i = 0; i < 210; i++) {
      far.push({
        x: rng.range(0, W),
        y: rng.range(0, H),
        r: rng.range(0.85, 1.75),
        color: rng.pick(palette),
        alpha: rng.range(0.55, 0.95),
        phase: rng.range(0, 6.28),
        speed: rng.range(0.8, 2.2)
      });
    }

    var mid = [];
    for (var j = 0; j < 115; j++) {
      mid.push({
        x: rng.range(0, W),
        y: rng.range(0, H),
        r: rng.range(1.6, 3.0),
        color: rng.pick(palette),
        alpha: rng.range(0.75, 1.0),
        phase: rng.range(0, 6.28),
        speed: rng.range(1.2, 3.0),
        spike: j < 28
      });
    }

    return { far: far, mid: mid };
  }

  function wrapCoord(v, max) {
    var m = v % max;
    return m < 0 ? m + max : m;
  }

  function render(ctx, state) {
    if (!layers) layers = buildStars();
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    var t = state.time;
    var cam = state.camera;

    // Layer 1: Far deep-field crisp starfield (parallax 0.06)
    for (var i = 0; i < layers.far.length; i++) {
      var s = layers.far[i];
      var sx = wrapCoord(s.x - cam.x * 0.06, W);
      var sy = wrapCoord(s.y - cam.y * 0.06, H);
      var tw = 0.78 + 0.22 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = s.alpha * tw;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 2: Mid-field luminous stars + 4-point optical diffraction spikes (parallax 0.16)
    for (var j = 0; j < layers.mid.length; j++) {
      var m = layers.mid[j];
      var mx = wrapCoord(m.x - cam.x * 0.16, W);
      var my = wrapCoord(m.y - cam.y * 0.16, H);
      var mtw = 0.80 + 0.20 * Math.sin(t * m.speed + m.phase);

      if (m.spike) {
        var halo = ctx.createRadialGradient(mx, my, 0.5, mx, my, m.r * 4.5);
        halo.addColorStop(0, m.color);
        halo.addColorStop(0.35, 'rgba(255, 245, 220, 0.35)');
        halo.addColorStop(1, 'rgba(255, 245, 220, 0)');
        ctx.globalAlpha = m.alpha * 0.85 * mtw;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 4.5, 0, Math.PI * 2);
        ctx.fill();

        var spLen = m.r * 5.8 * mtw;
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 1.15;
        ctx.globalAlpha = m.alpha * 0.65 * mtw;
        ctx.beginPath();
        ctx.moveTo(mx - spLen, my);
        ctx.lineTo(mx + spLen, my);
        ctx.moveTo(mx, my - spLen);
        ctx.lineTo(mx, my + spLen);
        ctx.stroke();
      }

      ctx.globalAlpha = m.alpha * mtw;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant ambient comets streaking across deep space
    ctx.globalAlpha = 1;
    for (var c = 0; c < state.comets.length; c++) {
      var cm = state.comets[c];
      var grad = ctx.createLinearGradient(cm.x, cm.y, cm.x - cm.vx * 2.1, cm.y - cm.vy * 2.1);
      grad.addColorStop(0, 'rgba(255, 246, 215, ' + Math.min(0.8, cm.alpha + 0.25) + ')');
      grad.addColorStop(1, 'rgba(180, 238, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cm.x, cm.y);
      ctx.lineTo(cm.x - cm.vx * 2.1, cm.y - cm.vy * 2.1);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }

  BOB.register('StarfieldRender', {
    render: render
  });
})(window.BOB);
