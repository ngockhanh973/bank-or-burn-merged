// debrisDust.js — the dust: sixty-five motes that say the shoal is old.
// The shoal is full of wreckage: sixty-five motes of dust and debris,
// drifting slowly, catching the lantern light. They are not obstacles
// and not collectibles — they are the proof that other ships came
// here, and did not all leave. The module moves them; the render
// module draws them as faint gold flecks, dimmer the deeper the fog.
(function registerDebrisDust(BOB) {
  function createDebris(state) {
    var rng = state.rng || null;
    var list = [];
    for (var i = 0; i < 65; i++) {
      var x = 0;
      var y = 0;
      if (rng) {
        x = rng.range(-1100, 1100);
        y = rng.range(-1100, 1100);
      } else {
        x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 2200 - 1100;
        y = (Math.sin(i * 78.233) * 12543.1234 % 1) * 2200 - 1100;
      }
      list.push({ x: x, y: y, size: 1 + ((i * 7) % 3), phase: i * 0.37, vx: (i % 5 - 2) * 0.6, vy: ((i * 3) % 5 - 2) * 0.5 });
    }
    return list;
  }

  function update(state, dt) {
    var debris = state.debris || [];
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    for (var i = 0; i < debris.length; i++) {
      var mote = debris[i];
      mote.x += (mote.vx || 0) * step;
      mote.y += (mote.vy || 0) * step;
      mote.phase = (mote.phase || 0) + step * 0.4;
      if (mote.x > 1180) mote.x = -1180;
      if (mote.x < -1180) mote.x = 1180;
      if (mote.y > 1180) mote.y = -1180;
      if (mote.y < -1180) mote.y = 1180;
    }
    return debris;
  }

  BOB.register('DebrisDust', {
    createDebris: createDebris,
    update: update
  });
})(window.BOB);
