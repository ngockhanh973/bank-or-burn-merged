(function (BOB) {
  'use strict';

  function createBanks(rng) {
    // 3 distinct drifting volumetric fog banks
    return [
      {
        id: 'bank-north',
        x: rng.range(180, 560),
        y: rng.range(160, 290),
        rx: 340,
        ry: 135,
        vx: 10.5,
        vy: 1.8,
        parallax: 0.24,
        alpha: 0.22,
        phase: rng.range(0, 6.28),
        tint: 'teal'
      },
      {
        id: 'bank-mid',
        x: rng.range(540, 960),
        y: rng.range(360, 510),
        rx: 410,
        ry: 155,
        vx: -14.2,
        vy: -2.1,
        parallax: 0.42,
        alpha: 0.26,
        phase: rng.range(0, 6.28),
        tint: 'deepTeal'
      },
      {
        id: 'bank-south',
        x: rng.range(260, 760),
        y: rng.range(520, 660),
        rx: 380,
        ry: 140,
        vx: 16.4,
        vy: -1.4,
        parallax: 0.58,
        alpha: 0.24,
        phase: rng.range(0, 6.28),
        tint: 'seafoam'
      }
    ];
  }

  function update(banks, dt) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    for (var i = 0; i < banks.length; i++) {
      var b = banks[i];
      b.phase += dt * 0.35;
      b.x += b.vx * dt;
      b.y += Math.sin(b.phase) * 6 * dt;
      if (b.x - b.rx > W + 120) b.x = -b.rx - 100;
      if (b.x + b.rx < -120) b.x = W + b.rx + 100;
      if (b.y < 110) b.y = 110;
      if (b.y > H - 60) b.y = H - 60;
    }
  }

  BOB.register('FogBanks', {
    createBanks: createBanks,
    update: update
  });
})(window.BOB);
