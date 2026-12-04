(function (BOB) {
  'use strict';

  function computeTwoFindProjection(state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var fogTier = sys.currentFogTier || 1;
    var c0 = state.chain.level;
    var c1 = Math.min(BOB.CONST.CHAIN_MAX, c0 + 1);
    var c2 = Math.min(BOB.CONST.CHAIN_MAX, c1 + 1);

    // Average remaining base value or standard cache (25)
    var base = 22;
    var openCount = 0;
    var sum = 0;
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      if (!state.activeSystemSites[i].harvested) {
        sum += state.activeSystemSites[i].baseValue;
        openCount += 1;
      }
    }
    if (openCount > 0) {
      base = sum / openCount;
    }

    var gain1 = BOB.ChainMultiplier.computeFindValue(base, c0, fogTier);
    var gain2 = BOB.ChainMultiplier.computeFindValue(base, c1, fogTier);
    var twoMoreGain = gain1 + gain2;
    var atRisk = state.chain.totalHoldValue;

    return {
      nextChain: c1,
      twoStepChain: c2,
      oneMoreGain: gain1,
      twoMoreGain: twoMoreGain,
      strandLoss: atRisk,
      summaryLine:
        'IF YOU FIND 2 MORE: CHAIN x' +
        c2 +
        ', +' +
        BOB.Math2D.formatNumber(twoMoreGain) +
        ' — IF YOU STRAND: -' +
        BOB.Math2D.formatNumber(atRisk)
    };
  }

  BOB.register('ChainForecast', {
    computeTwoFindProjection: computeTwoFindProjection
  });
})(window.BOB);
