(function (BOB) {
  'use strict';

  function applyDrift(state, dt) {
    if (state.ship.docked) return;
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tierCfg = BOB.FogTiers.getTier(sys.currentFogTier);
    var hullMult = BOB.RefitEffects.getFogDriftMultiplier(state.refits);

    var force = tierCfg.driftForce * hullMult;
    var driftAngle = Math.sin(state.time * 0.28 + sys.seedOffset) * 0.45 + 0.15;

    // Gentle eastward push from advancing fog front + swirling cross-current
    state.ship.vx += Math.cos(driftAngle) * force * dt;
    state.ship.vy += Math.sin(driftAngle) * force * 0.65 * dt;
  }

  BOB.register('FogDrift', {
    applyDrift: applyDrift
  });
})(window.BOB);
