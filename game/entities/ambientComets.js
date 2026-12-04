(function (BOB) {
  'use strict';

  function createComets(rng) {
    var list = [];
    for (var i = 0; i < 3; i++) {
      list.push({
        x: rng.range(180, 1180),
        y: rng.range(90, 460),
        vx: -rng.range(28, 52),
        vy: rng.range(12, 24),
        length: rng.range(55, 110),
        alpha: rng.range(0.25, 0.5)
      });
    }
    return list;
  }

  function update(comets, dt) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    for (var i = 0; i < comets.length; i++) {
      var c = comets[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.x < -160 || c.y > H + 120) {
        c.x = W + 120 + (i * 170) % 320;
        c.y = 70 + (i * 110) % 240;
      }
    }
  }

  BOB.register('AmbientComets', {
    createComets: createComets,
    update: update
  });
})(window.BOB);
