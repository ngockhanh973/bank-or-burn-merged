// burnEffects.js — the jump, seen: a flash, and the ship gone.
// A jump is not a teleport — it is a burn. The screen flashes gold, the
// ship throws a fan of sparks, and the fog where it was thins for a
// second, as if the charts it burned lit the dark behind it. The effect
// is two numbers on the state (flashAlpha, particles) that decay every
// frame; the render reads them, and nothing else does.
(function registerBurnEffects(BOB) {
  function flash(state, route) {
    if (!state.burnEffects) state.burnEffects = { particles: [], flashAlpha: 0 };
    state.burnEffects.flashAlpha = 0.85;
    var ship = state.ship || {};
    for (var i = 0; i < 24; i++) {
      var a = (i / 24) * Math.PI * 2;
      var speed = 60 + (i % 6) * 30;
      state.burnEffects.particles.push({
        x: ship.x || 0,
        y: ship.y || 0,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0.7 + (i % 4) * 0.1,
        size: 2 + (i % 3)
      });
    }
    return state.burnEffects;
  }

  function update(state, dt) {
    var fx = state.burnEffects || { particles: [], flashAlpha: 0 };
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    fx.flashAlpha = Math.max(0, (fx.flashAlpha || 0) - step * 1.8);
    for (var i = (fx.particles || []).length - 1; i >= 0; i--) {
      var p = fx.particles[i];
      p.life -= step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vx *= 0.97;
      p.vy *= 0.97;
      if (p.life <= 0) fx.particles.splice(i, 1);
    }
    state.burnEffects = fx;
    return fx;
  }

  BOB.register('BurnEffects', {
    flash: flash,
    update: update
  });
})(window.BOB);
