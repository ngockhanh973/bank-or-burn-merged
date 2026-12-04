// thrustPlumeRender.js — the thrust plume: fire you can budget.
// Thrust burns oil at 1 per second, and the plume shows it: a gold-orange
// cone behind the ship, longer and brighter the harder you push, flickering
// with the burn. When the tank runs low the plume thins and reddens —
// the ship tells you it is thirsty before the gauge does. The oil
// particles ride the plume: sparks, gold when full, red when low.
(function registerThrustPlumeRender(BOB) {
  function render(ctx, state) {
    var ship = state.ship || {};
    if (!ship.thrusting) return;
    var cam = state.camera || {};
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    var p = toScreen(ship.x || 0, ship.y || 0);
    var angle = ship.angle || 0;
    var oil = state.oil || {};
    var low = (oil.current || 0) <= 22;
    var flicker = 0.75 + 0.25 * Math.sin((state.time || 0) * 29);
    var len = (46 + (ship.thrustPower || 0.5) * 30) * flicker;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    var grad = ctx.createLinearGradient(-38, 0, -38 - len, 0);
    grad.addColorStop(0, low ? 'rgba(255, 123, 84, 0.95)' : 'rgba(255, 214, 120, 0.95)');
    grad.addColorStop(0.5, low ? 'rgba(228, 87, 46, 0.6)' : 'rgba(255, 179, 71, 0.6)');
    grad.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-38, -7);
    ctx.lineTo(-38 - len, 0);
    ctx.lineTo(-38, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-38, -3.5);
    ctx.lineTo(-38 - len * 0.55, 0);
    ctx.lineTo(-38, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (BOB.OilParticles) {
      var list = (state.oilParticles && state.oilParticles.list) || [];
      ctx.save();
      for (var i = 0; i < list.length; i++) {
        var pt = list[i];
        var pp = toScreen(pt.x, pt.y);
        var lifeFrac = Math.max(0, pt.life / (pt.maxLife || 0.9));
        ctx.globalAlpha = lifeFrac;
        ctx.fillStyle = BOB.OilParticles.colorFor(pt);
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, pt.size * lifeFrac + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  BOB.register('ThrustPlumeRender', {
    render: render
  });
})(window.BOB);
