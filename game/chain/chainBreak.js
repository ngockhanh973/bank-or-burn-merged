(function (BOB) {
  'use strict';

  function createBreakState() {
    return {
      active: false,
      elapsed: 0,
      brokenLevel: 1,
      lostChartsValue: 0,
      shards: [],
      sparks: []
    };
  }

  function triggerBreak(breakState, trail, chainLevel, lostValue) {
    breakState.active = true;
    breakState.elapsed = 0;
    breakState.brokenLevel = chainLevel;
    breakState.lostChartsValue = lostValue;
    breakState.shards.length = 0;
    breakState.sparks.length = 0;

    var count = Math.max(2, Math.min(8, chainLevel));
    for (var i = 0; i < count; i++) {
      var node = trail.nodes[i] || { x: 0, y: 0, angle: 0 };
      var spreadAngle = -Math.PI * 0.35 + (i / Math.max(1, count - 1)) * Math.PI * 0.7;
      var speed = 35 + i * 16;
      breakState.shards.push({
        x: node.x,
        y: node.y,
        vx: Math.cos(spreadAngle) * speed - 22,
        vy: Math.sin(spreadAngle) * speed + 44 + i * 9,
        angle: node.angle,
        vAngle: (i % 2 === 0 ? 1 : -1) * (1.8 + i * 0.45),
        alpha: 1.0,
        index: i + 1
      });

      for (var s = 0; s < 7; s++) {
        var a = (s / 7) * Math.PI * 2 + i * 0.4;
        var sp = 50 + (s * 21) % 95;
        breakState.sparks.push({
          x: node.x,
          y: node.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.7 + (s % 3) * 0.35,
          maxLife: 1.4,
          size: 2.5 + (s % 3)
        });
      }
    }
  }

  function update(breakState, dt) {
    if (!breakState.active) return;
    breakState.elapsed += dt;

    for (var i = 0; i < breakState.shards.length; i++) {
      var sh = breakState.shards[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 32 * dt; // slow downward drift into the fog abyss
      sh.vx *= 0.992;
      sh.angle += sh.vAngle * dt;
      sh.alpha = Math.max(0.22, 1 - breakState.elapsed * 0.16);
    }

    for (var j = breakState.sparks.length - 1; j >= 0; j--) {
      var sp = breakState.sparks[j];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.life -= dt;
      if (sp.life <= 0) {
        breakState.sparks.splice(j, 1);
      }
    }
  }

  function clear(breakState) {
    breakState.active = false;
    breakState.shards.length = 0;
    breakState.sparks.length = 0;
  }

  BOB.register('ChainBreak', {
    createBreakState: createBreakState,
    triggerBreak: triggerBreak,
    update: update,
    clear: clear
  });
})(window.BOB);
