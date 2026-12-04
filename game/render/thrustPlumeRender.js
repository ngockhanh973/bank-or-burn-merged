(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var ship = state.ship;
    var cam = state.camera;

    // 1. Render glowing thrust ember & smoke particles
    var list = state.oilParticles.list;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var pt = BOB.Camera.worldToScreen(cam, p.x, p.y);
      var t = BOB.Math2D.clamp(p.life / p.maxLife, 0, 1);

      ctx.save();
      ctx.globalAlpha = t * (p.kind === 'smoke' ? 0.55 : 0.92);
      if (p.kind === 'smoke') {
        ctx.fillStyle = '#8FA3A6';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.size * (1.8 - t * 0.6), 0, Math.PI * 2);
        ctx.fill();
      } else {
        var g = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, p.size * 2.2);
        g.addColorStop(0, '#FFF8D6');
        g.addColorStop(0.45, '#F5B942');
        g.addColorStop(1, 'rgba(228, 87, 46, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Volumetric twin golden plasma thrust plume when engine firing (or subtle idle pilot flame)
    if (state.oil.empty || state.mode === 'stranded') return;
    var power = Math.max(ship.thrustPower, state.mode === 'play' ? 0.16 : 0);
    if (power <= 0.02) return;

    var sp = BOB.Camera.worldToScreen(cam, ship.x, ship.y);
    var flicker = 0.88 + 0.24 * Math.sin(state.time * 42);
    var plumeLen = (32 + power * 104) * flicker;
    var plumeW = 10 + power * 13;

    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(ship.angle);
    ctx.globalCompositeOperation = 'lighter';

    var offsets = [-17, 17];
    for (var n = 0; n < offsets.length; n++) {
      var ny = offsets[n];
      var sx = -62;

      // Outer amber-coral plasma halo
      var outer = ctx.createLinearGradient(sx, ny, sx - plumeLen, ny);
      outer.addColorStop(0, 'rgba(255, 224, 130, 0.86)');
      outer.addColorStop(0.42, 'rgba(245, 165, 58, 0.56)');
      outer.addColorStop(0.78, 'rgba(228, 87, 46, 0.26)');
      outer.addColorStop(1, 'rgba(228, 87, 46, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.moveTo(sx, ny - plumeW * 0.65);
      ctx.quadraticCurveTo(sx - plumeLen * 0.55, ny - plumeW * 0.8, sx - plumeLen, ny);
      ctx.quadraticCurveTo(sx - plumeLen * 0.55, ny + plumeW * 0.8, sx, ny + plumeW * 0.65);
      ctx.closePath();
      ctx.fill();

      // White-hot inner plasma core
      var innerLen = plumeLen * 0.62;
      var inner = ctx.createLinearGradient(sx, ny, sx - innerLen, ny);
      inner.addColorStop(0, 'rgba(255, 255, 245, 0.96)');
      inner.addColorStop(0.55, 'rgba(255, 228, 140, 0.72)');
      inner.addColorStop(1, 'rgba(245, 185, 66, 0)');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.moveTo(sx, ny - plumeW * 0.34);
      ctx.lineTo(sx - innerLen, ny);
      ctx.lineTo(sx, ny + plumeW * 0.34);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  BOB.register('ThrustPlumeRender', {
    render: render
  });
})(window.BOB);
