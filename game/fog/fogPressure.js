(function (BOB) {
  'use strict';

  function computePressure(state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tierFactor = (sys.currentFogTier - 1) / 4;
    var oilFactor = 1 - BOB.Math2D.clamp(state.oil.current / Math.max(1, state.oil.max), 0, 1);
    var wallFactor = BOB.Math2D.clamp((state.fogWall.wallScreenFraction - 0.12) / 0.35, 0, 1);
    var chainFactor = (state.chain.level - 1) / 7;

    var index = BOB.Math2D.clamp(
      tierFactor * 0.28 + oilFactor * 0.34 + wallFactor * 0.22 + chainFactor * 0.16,
      0,
      1
    );

    return {
      index: index,
      label: index > 0.72 ? 'CRITICAL' : index > 0.45 ? 'HIGH' : index > 0.22 ? 'RISING' : 'CALM',
      oilCritical: state.oil.critical,
      highChain: state.chain.level >= 5
    };
  }

  BOB.register('FogPressure', {
    computePressure: computePressure
  });
})(window.BOB);
