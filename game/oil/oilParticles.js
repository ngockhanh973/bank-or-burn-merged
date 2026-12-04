(function (BOB) {
  'use strict';

  function createPool() {
    return {
      list: []
    };
  }

  function emitThrust(pool, ship, lowOil) {
    var sternX = ship.x - Math.cos(ship.angle) * 58;
    var sternY = ship.y - Math.sin(ship.angle) * 58;
    var count = lowOil ? 1 : 2;
    for (var i = 0; i < count; i++) {
      var spread = (Math.random() - 0.5) * 0.48;
      var dir = ship.angle + Math.PI + spread;
      var spd = 95 + Math.random() * 145;
      pool.list.push({
        x: sternX + (Math.random() - 0.5) * 10,
        y: sternY + (Math.random() - 0.5) * 10,
        vx: ship.vx * 0.25 + Math.cos(dir) * spd,
        vy: ship.vy * 0.25 + Math.sin(dir) * spd,
        life: 0.28 + Math.random() * 0.34,
        maxLife: 0.62,
        size: 3.0 + Math.random() * 4.5,
        kind: lowOil && Math.random() < 0.45 ? 'smoke' : 'ember'
      });
    }
    if (pool.list.length > 180) {
      pool.list.splice(0, pool.list.length - 180);
    }
  }

  function emitDrySputter(pool, ship) {
    var sternX = ship.x - Math.cos(ship.angle) * 56;
    var sternY = ship.y - Math.sin(ship.angle) * 56;
    pool.list.push({
      x: sternX,
      y: sternY,
      vx: -Math.cos(ship.angle) * 45 + (Math.random() - 0.5) * 20,
      vy: -Math.sin(ship.angle) * 45 + (Math.random() - 0.5) * 20,
      life: 0.45,
      maxLife: 0.45,
      size: 6.5,
      kind: 'smoke'
    });
  }

  function update(pool, dt) {
    for (var i = pool.list.length - 1; i >= 0; i--) {
      var p = pool.list[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= dt;
      if (p.life <= 0) {
        pool.list.splice(i, 1);
      }
    }
  }

  BOB.register('OilParticles', {
    createPool: createPool,
    emitThrust: emitThrust,
    emitDrySputter: emitDrySputter,
    update: update
  });
})(window.BOB);
