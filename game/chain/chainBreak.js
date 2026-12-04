// chainBreak.js — the break: what a strand is, and what it leaves behind.
// A strand is the chain breaking: the hold is lost, the level resets,
// and the ship is left drifting with emergency oil. The break itself is
// a short, visible event — shards of the broken chain, sparks, a shake
// — that lasts 2.5 seconds and then clears. The numbers are the
// telemetry's: the level that broke, the value that was lost, the oil
// at the break. Nothing here is invented; the report reads it.
(function registerChainBreak(BOB) {
  function startBreak(state, level, lost) {
    var cb = state.chainBreak || {};
    cb.active = true;
    cb.elapsed = 0;
    cb.brokenLevel = level || 0;
    cb.lostChartsValue = lost || 0;
    cb.shards = [];
    cb.sparks = [];
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * Math.PI * 2;
      cb.shards.push({ x: state.ship.x || 0, y: state.ship.y || 0, vx: Math.cos(a) * (40 + (i % 5) * 22), vy: Math.sin(a) * (40 + (i % 5) * 22), life: 1.2, size: 3 + (i % 4) });
    }
    for (var j = 0; j < 10; j++) {
      cb.sparks.push({ x: state.ship.x || 0, y: state.ship.y || 0, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.6 });
    }
    state.chainBreak = cb;
    return cb;
  }

  function update(state, dt) {
    var cb = state.chainBreak || {};
    if (!cb.active) return cb;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    cb.elapsed = (cb.elapsed || 0) + step;
    for (var i = (cb.shards || []).length - 1; i >= 0; i--) {
      var shard = cb.shards[i];
      shard.life -= step;
      shard.x += shard.vx * step;
      shard.y += shard.vy * step;
      shard.vx *= 0.98;
      shard.vy *= 0.98;
      if (shard.life <= 0) cb.shards.splice(i, 1);
    }
    for (var j = (cb.sparks || []).length - 1; j >= 0; j--) {
      var spark = cb.sparks[j];
      spark.life -= step;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      if (spark.life <= 0) cb.sparks.splice(j, 1);
    }
    if (cb.elapsed > 2.5) {
      cb.active = false;
      cb.elapsed = 0;
    }
    return cb;
  }

  function isBreaking(state) {
    return !!(state.chainBreak && state.chainBreak.active);
  }

  BOB.register('ChainBreak', {
    startBreak: startBreak,
    update: update,
    isBreaking: isBreaking
  });
})(window.BOB);
