(function (BOB) {
  'use strict';

  function buildDilemma(state) {
    var chainLvl = state.chain.level;
    var nextChain = Math.min(BOB.CONST.CHAIN_MAX, chainLvl + 1);
    var holdVal = state.chain.totalHoldValue;
    var nextFind = BOB.ChainMultiplier.estimateNextFind(state);

    var banner =
      holdVal > 0
        ? 'CHAIN x' +
          chainLvl +
          ' — ONE MORE FIND +' +
          BOB.Math2D.formatNumber(nextFind) +
          ' · STRAND -' +
          BOB.Math2D.formatNumber(holdVal)
        : 'CHAIN x1 — SCAN & COLLECT GLINTS · BANK 1,000 BEFORE SOL 6';

    var bankButtonLabel =
      holdVal > 0
        ? 'BANK NOW (+' + BOB.Math2D.formatNumber(holdVal) + ' SAFE)'
        : 'BANK NOW (+0 SAFE)';

    var pushButtonLabel = 'PUSH ON (CHAIN x' + nextChain + ')';

    return {
      banner: banner,
      bankButtonLabel: bankButtonLabel,
      pushButtonLabel: pushButtonLabel,
      nextFind: nextFind,
      holdVal: holdVal,
      chainLevel: chainLvl,
      nextChain: nextChain
    };
  }

  BOB.register('DecisionDilemma', {
    buildDilemma: buildDilemma
  });
})(window.BOB);
