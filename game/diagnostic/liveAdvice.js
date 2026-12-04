(function (BOB) {
  'use strict';

  function getAdvice(state) {
    var holdVal = state.chain.totalHoldValue;
    var chainLvl = state.chain.level;
    var nextFind = BOB.ChainMultiplier.estimateNextFind(state);
    var oil = Math.round(state.oil.current);
    var safeOil = BOB.OilTelemetry.estimateSafeOilMargin(state);

    if (holdVal <= 0) {
      return {
        tone: 'explore',
        line: 'BEST NOW: SCAN (SPACE) & BUILD CHAIN — FIRST FIND +' + nextFind + ' CHARTS'
      };
    }

    if (oil <= safeOil + 8 || state.clock.remainingSec <= 60) {
      return {
        tone: 'urgent_bank',
        line:
          'BEST NOW: BANK AT CHAIN x' +
          chainLvl +
          ' — +' +
          BOB.Math2D.formatNumber(holdVal) +
          ' SAFE, OIL LOW (' +
          oil +
          ')'
      };
    }

    if (chainLvl >= 5 || holdVal >= 260 || state.banked + holdVal >= state.targetBanked) {
      return {
        tone: 'bank',
        line:
          'BEST NOW: BANK AT CHAIN x' +
          chainLvl +
          ' — +' +
          BOB.Math2D.formatNumber(holdVal) +
          ' SAFE, NEXT FIND ONLY +' +
          BOB.Math2D.formatNumber(nextFind)
      };
    }

    return {
      tone: 'push',
      line:
        'BEST NOW: PUSH TO CHAIN x' +
        Math.min(8, chainLvl + 1) +
        ' — NEXT FIND +' +
        BOB.Math2D.formatNumber(nextFind) +
        ', OIL SAFE (' +
        oil +
        ')'
    };
  }

  BOB.register('LiveAdvice', {
    getAdvice: getAdvice
  });
})(window.BOB);
