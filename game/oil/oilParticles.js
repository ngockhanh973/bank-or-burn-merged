// oilParticles.js — oil you can see. Thrust burns oil, and burning oil
// throws sparks: gold when the tank is full, thin and red when it runs
// low, nothing at all when it runs dry — which is the game's way of
// telling you, without a single word, that you are about to strand.
// Particles are visual only; the oil math lives in OilTank.
(function registerOilParticles(BOB) {
  function ensureList(state) {
    if (!state.oilParticles) state.oilParticles = { list: [] };
    if (!state.oilParticles.list) state.oilParticles.list = [];
    return state.oilParticles.list;
  }

  function emit(state, x, y, count, kind) {
    var list = ensureList(state);
    var oil = state.oil || {};
    var low = (oil.current || 0) <= 22;
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 30 + Math.random() * 90;
      list.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.4 + Math.random() * 0.5,
        maxLife: 0.9,
        size: 1.5 + Math.random() * 2.5,
        kind: kind || (low ? 'low' : 'thrust')
      });
    }
    if (list.length > 220) list.splice(0, list.length - 220);
  }

  function update(state, dt) {
    var list = ensureList(state);
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    var ship = state.ship || {};
    if (ship.thrusting && state.oil && (state.oil.current || 0) > 0) {
      var backX = (ship.x || 0) - Math.cos(ship.angle || 0) * 26;
      var backY = (ship.y || 0) - Math.sin(ship.angle || 0) * 26;
      emit(state, backX, backY, 2, 'thrust');
    }
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i];
      p.life -= step;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vx *= 0.98;
      p.vy *= 0.98;
    }
    return list;
  }

  function colorFor(particle) {
    if (particle.kind === 'low') return '#FF7B54';
    if (particle.kind === 'leak') return '#E4572E';
    return '#FFB347';
  }

  BOB.register('OilParticles', {
    update: update,
    emit: emit,
    colorFor: colorFor,
    ensureList: ensureList
  });
})(window.BOB);
