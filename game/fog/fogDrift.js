// fogDrift.js — the drift: the fog pushes the ship, gently, toward trouble.
// In fog tier 4 and 5 the fog has a current: a slow push, away from the
// nearest beacon, stronger the deeper the tier. It is never strong
// enough to overpower thrust — it is strong enough that a drifting ship
// (oil 0) slides toward the dark instead of toward safety. The push is
// a vector on the state, applied by the loop; this module computes it.
(function registerFogDrift(BOB) {
  function driftVector(state) {
    var tier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) tier = state.systems[i].currentFogTier || 1;
      }
    }
    if (tier < 4) return { x: 0, y: 0, strength: 0, tier: tier };
    var ship = state.ship || {};
    var nearest = null;
    var nearestD = Infinity;
    for (var j = 0; j < (state.beacons || []).length; j++) {
      var beacon = state.beacons[j];
      if (beacon.status === 'doomed') continue;
      var dx = (ship.x || 0) - (beacon.x || 0);
      var dy = (ship.y || 0) - (beacon.y || 0);
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < nearestD) { nearestD = d; nearest = beacon; }
    }
    var strength = tier === 4 ? 6 : 12;
    // Hull refits fight the drift: T1 Keel -20%, T2 Baffle -40%,
    // T3 Stormcast -60% (audited refit bay, 951c6e8f).
    var hullTier = 0;
    if (state.refits && state.refits.tiers) hullTier = state.refits.tiers.hull || 0;
    strength = strength * (1 - 0.2 * hullTier);
    if (!nearest || nearestD === 0) return { x: 0, y: 0, strength: strength, tier: tier };
    var ux = ((ship.x || 0) - nearest.x) / nearestD;
    var uy = ((ship.y || 0) - nearest.y) / nearestD;
    return { x: ux * strength, y: uy * strength, strength: strength, tier: tier };
  }

  function applyDrift(state, dt) {
    var v = driftVector(state);
    if (v.strength === 0) return v;
    var ship = state.ship || {};
    if (ship.docked) return v;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    ship.vx = (ship.vx || 0) + v.x * step;
    ship.vy = (ship.vy || 0) + v.y * step;
    return v;
  }

  BOB.register('FogDrift', {
    driftVector: driftVector,
    applyDrift: applyDrift
  });
})(window.BOB);
