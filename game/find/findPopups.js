(function (BOB) {
  'use strict';

  function createPool() {
    return { items: [] };
  }

  function spawn(pool, x, y, text, color, duration) {
    pool.items.push({
      x: x,
      y: y,
      vy: -36,
      text: text,
      color: color || BOB.CONST.PALETTE.lanternBright,
      life: duration || 1.6,
      maxLife: duration || 1.6
    });
  }

  function update(pool, dt) {
    for (var i = pool.items.length - 1; i >= 0; i--) {
      var it = pool.items[i];
      it.y += it.vy * dt;
      it.vy *= 0.96;
      it.life -= dt;
      if (it.life <= 0) {
        pool.items.splice(i, 1);
      }
    }
  }

  BOB.register('FindPopups', {
    createPool: createPool,
    spawn: spawn,
    update: update
  });
})(window.BOB);
