(function (BOB) {
  'use strict';

  function createDust(rng) {
    var motes = [];
    for (var i = 0; i < 65; i++) {
      motes.push({
        x: rng.range(0, BOB.CONST.VIEW_W),
        y: rng.range(0, BOB.CONST.VIEW_H),
        size: rng.range(1.2, 3.2),
        depth: rng.range(0.35, 1.15),
        alpha: rng.range(0.22, 0.62),
        warm: rng.chance(0.55),
        phase: rng.range(0, 6.28)
      });
    }
    return motes;
  }

  function update(motes, ship, dt) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.phase += dt * 1.5;
      m.x -= (ship.vx * 0.35 + 14) * m.depth * dt;
      m.y -= (ship.vy * 0.35 - 4) * m.depth * dt;
      if (m.x < -10) m.x = W + 10;
      if (m.x > W + 10) m.x = -10;
      if (m.y < -10) m.y = H + 10;
      if (m.y > H + 10) m.y = -10;
    }
  }

  BOB.register('DebrisDust', {
    createDust: createDust,
    update: update
  });
})(window.BOB);
