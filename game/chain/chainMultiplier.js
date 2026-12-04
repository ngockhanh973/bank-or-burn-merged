(function (BOB) {
  'use strict';

  function getFogMult(fogTier) {
    var idx = BOB.Math2D.clamp((fogTier || 1) - 1, 0, BOB.CONST.FOG_MULTIPLIERS.length - 1);
    return BOB.CONST.FOG_MULTIPLIERS[idx];
  }

  function computeFindValue(baseValue, chainLevel, fogTier) {
    var c = BOB.Math2D.clamp(chainLevel || 1, BOB.CONST.CHAIN_MIN, BOB.CONST.CHAIN_MAX);
    var fm = getFogMult(fogTier);
    return Math.round(baseValue * c * fm);
  }

  function estimateNextFind(state, overrideFogTier) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var fogTier = overrideFogTier || sys.currentFogTier || 1;
    var chainLevel = state.chain.level;

    var baseSum = 0;
    var count = 0;
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var s = state.activeSystemSites[i];
      if (!s.harvested) {
        baseSum += s.baseValue;
        count += 1;
      }
    }
    var avgBase = count > 0 ? baseSum / count : 25;
    return computeFindValue(avgBase, chainLevel, fogTier);
  }

  function formatBreakdown(baseValue, chainLevel, fogTier) {
    var fm = getFogMult(fogTier);
    var total = computeFindValue(baseValue, chainLevel, fogTier);
    return baseValue + ' x' + chainLevel + ' x' + fm.toFixed(2) + ' = +' + total;
  }

  BOB.register('ChainMultiplier', {
    getFogMult: getFogMult,
    computeFindValue: computeFindValue,
    estimateNextFind: estimateNextFind,
    formatBreakdown: formatBreakdown
  });
})(window.BOB);
