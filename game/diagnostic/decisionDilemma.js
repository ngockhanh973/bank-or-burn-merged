// decisionDilemma.js — the dilemma: BANK NOW, or PUSH ON, both priced.
// Every find creates the dilemma: bank the hold now, safe, or push
// on to the next find. The dilemma is not a feeling — it is two
// numbers. BANK NOW prints the hold, safe, forever. PUSH ON prints
// the next find's value, the chain it would reach, and the strand
// price — the whole hold, gone, if the oil runs out or the fog takes
// you. The player chooses with the numbers in front of them, which is
// why the dilemma is the game's decision, not its decoration.
(function registerDecisionDilemma(BOB) {
  function build(state) {
    var chain = state.chain || {};
    var hold = chain.totalHoldValue || 0;
    var level = chain.level || 0;
    var next = BOB.ChainForecast ? BOB.ChainForecast.nextFindEstimate(state) : null;
    var nextValue = next ? next.value : 0;
    var oil = state.oil || {};
    var fogTier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) fogTier = state.systems[i].currentFogTier || 1;
      }
    }
    return {
      bankNow: {
        label: 'BANK NOW',
        amount: hold,
        safe: true,
        line: 'BANK NOW (+' + hold + ' SAFE)'
      },
      pushOn: {
        label: 'PUSH ON',
        nextFind: nextValue,
        nextChain: Math.min(8, level + 1),
        strandLoss: hold,
        oil: oil.current || 0,
        fogTier: fogTier,
        line: 'PUSH ON (NEXT FIND +' + nextValue + ' · CHAIN x' + Math.min(8, level + 1) + ' · STRAND −' + hold + ')'
      },
      line: 'BANK NOW (+' + hold + ' SAFE) OR PUSH ON (NEXT +' + nextValue + ' · STRAND −' + hold + ')'
    };
  }

  BOB.register('DecisionDilemma', {
    build: build
  });
})(window.BOB);
