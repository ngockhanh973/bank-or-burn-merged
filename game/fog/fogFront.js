(function (BOB) {
  'use strict';

  function createFogFront(systems, beacons) {
    return {
      sol: 1,
      tierBoost: 0,
      frontRadius: 0.96, // shrinks inward toward home beacon (Saltspire at 0.14, 0.52) each sol
      merrowTier3Sol: 3,
      schedule: BOB.FogTimeline.buildSchedule(systems, beacons)
    };
  }

  function syncSystemTiers(state) {
    var sol = state.clock.sol;
    var boost = Math.max(0, sol - 1);
    state.fogFront.sol = sol;
    state.fogFront.tierBoost = boost;
    state.fogFront.frontRadius = Math.max(0.14, 0.98 - (sol - 1) * 0.16);

    for (var i = 0; i < state.systems.length; i++) {
      var sys = state.systems[i];
      // Fog advances 1 tier/sol from outer rim inward; Merrow hits Tier 3 on Sol 3
      var tierDelta = Math.max(0, Math.floor((sol - 1) * (0.55 + sys.outerDepth * 0.65)));
      var tier = BOB.Math2D.clamp(sys.baseFogTier + tierDelta, 1, 5);
      if (sys.id === 'sys-08' && sol >= 3) {
        tier = Math.max(tier, Math.min(5, sol)); // Merrow reaches Tier 3 on Sol 3!
      }
      sys.currentFogTier = tier;
      sys.fogMult = BOB.FogTiers.getTier(tier).findMult;
    }
  }

  function advanceFrontForSol(state, newSol) {
    syncSystemTiers(state);
    var curSys = BOB.GameState.getSystemById(state, state.currentSystemId);
    if (curSys.currentFogTier > state.stats.deepestFogTier) {
      state.stats.deepestFogTier = curSys.currentFogTier;
    }
    BOB.FogWall.nudgeForSolAdvance(state.fogWall, curSys.currentFogTier, newSol);
  }

  function predictTierAtSol(sys, targetSol) {
    var tierDelta = Math.max(0, Math.floor((targetSol - 1) * (0.55 + sys.outerDepth * 0.65)));
    var tier = BOB.Math2D.clamp(sys.baseFogTier + tierDelta, 1, 5);
    if (sys.id === 'sys-08' && targetSol >= 3) {
      tier = Math.max(tier, Math.min(5, targetSol));
    }
    return tier;
  }

  BOB.register('FogFront', {
    createFogFront: createFogFront,
    syncSystemTiers: syncSystemTiers,
    advanceFrontForSol: advanceFrontForSol,
    predictTierAtSol: predictTierAtSol
  });
})(window.BOB);
