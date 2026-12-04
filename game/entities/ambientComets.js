// ambientComets.js — the comets: three slow arcs across the deep.
// Three comets cross the shoal on long, slow arcs — white-gold heads
// with fading tails, far away, unhurried. They are the sky moving:
// proof the world does not wait for the player. The module moves
// them; the render module draws them. A comet that crosses the frame
// is a clock the player can feel.
(function registerAmbientComets(BOB) {
  function createComets(state) {
    var rng = state.rng || null;
    var list = [];
    for (var i = 0; i < 3; i++) {
      list.push({
        x: rng ? rng.range(-900, 900) : -600 + i * 600,
        y: rng ? rng.range(-700, 700) : -400 + i * 350,
        vx: 14 + i * 5,
        vy: 6 + i * 3,
        tail: 90 + i * 30,
        phase: i * 2.1
      });
    }
    return list;
  }

  function update(state, dt) {
    var comets = state.comets || [];
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    for (var i = 0; i < comets.length; i++) {
      var comet = comets[i];
      comet.x += (comet.vx || 0) * step;
      comet.y += (comet.vy || 0) * step;
      comet.phase = (comet.phase || 0) + step * 0.3;
      if (comet.x > 1250) { comet.x = -1250; comet.y = -600 + (i * 400); }
      if (comet.y > 800) comet.y = -800;
    }
    return comets;
  }

  BOB.register('AmbientComets', {
    createComets: createComets,
    update: update
  });
})(window.BOB);
