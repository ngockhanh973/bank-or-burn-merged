(function (BOB) {
  'use strict';

  function createPool() {
    return {
      particles: [],
      flashAlpha: 0
    };
  }

  function spawnJumpBurst(pool, x, y, chartsBurned) {
    pool.flashAlpha = 0.52;
    var count = 24 + chartsBurned * 12;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + Math.random() * 0.25;
      var spd = 70 + Math.random() * 190;
      pool.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.55 + Math.random() * 0.55,
        maxLife: 1.1,
        size: 2.5 + Math.random() * 4.5,
        color: i % 3 === 0 ? BOB.CONST.PALETTE.coralBright : BOB.CONST.PALETTE.lanternGold
      });
    }
  }

  function update(pool, dt) {
    if (pool.flashAlpha > 0) {
      pool.flashAlpha = Math.max(0, pool.flashAlpha - dt * 1.4);
    }
    for (var i = pool.particles.length - 1; i >= 0; i--) {
      var p = pool.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) {
        pool.particles.splice(i, 1);
      }
    }
  }

  BOB.register('BurnEffects', {
    createPool: createPool,
    spawnJumpBurst: spawnJumpBurst,
    update: update
  });
})(window.BOB);
