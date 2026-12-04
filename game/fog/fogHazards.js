(function (BOB) {
  'use strict';

  function computeSquallIntensity(state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tier = sys.currentFogTier || 1;
    if (tier < 3) return 0;
    var base = (tier - 2) / 3;
    var pulse = 0.65 + 0.35 * Math.sin(state.time * 2.2);
    return BOB.Math2D.clamp(base * pulse, 0, 1);
  }

  function getCoralEdgeGlow(state) {
    var wallFrac = state.fogWall.wallScreenFraction;
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    return BOB.Math2D.clamp(0.45 + wallFrac * 1.1 + (sys.currentFogTier - 1) * 0.1, 0.45, 1.0);
  }

  BOB.register('FogHazards', {
    computeSquallIntensity: computeSquallIntensity,
    getCoralEdgeGlow: getCoralEdgeGlow
  });
})(window.BOB);
