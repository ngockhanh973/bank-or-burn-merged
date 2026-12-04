(function (BOB) {
  'use strict';

  function computeChainEfficiency(state) {
    var totalFinds = Math.max(1, state.stats.findsCount);
    var avgBankPerDock = state.stats.banksCount > 0 ? Math.round(state.banked / state.stats.banksCount) : 0;
    var retentionDenom = Math.max(1, state.banked + state.stats.chartsLostToStrand);
    var retentionPct = Math.round((state.banked / retentionDenom) * 100);

    return {
      maxChain: state.stats.maxChain,
      totalFinds: totalFinds,
      avgBankPerDock: avgBankPerDock,
      retentionPct: retentionPct,
      chartsLost: state.stats.chartsLostToStrand
    };
  }

  BOB.register('ChainAnalytics', {
    computeChainEfficiency: computeChainEfficiency
  });
})(window.BOB);
