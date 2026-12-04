(function (BOB) {
  'use strict';

  function onFind(state, findRecord) {
    var lvl = state.chain.level;
    if (lvl > state.stats.maxChain) {
      state.stats.maxChain = lvl;
    }

    if (lvl === 4 && !state.solArc.recordedChain4) {
      state.solArc.recordedChain4 = true;
      BOB.SolArc.addNote(state, state.clock.sol, 'chain x4');
    }

    if (lvl >= 8 && !state.solArc.recordedChain8) {
      state.solArc.recordedChain8 = true;
      BOB.SolArc.addNote(state, state.clock.sol, 'chain x8');
    }

    if (lvl >= 6) {
      BOB.Camera.triggerShake(state.camera, 5.5, 0.22);
      state.storyBanner =
        lvl >= 8
          ? 'CHAIN x8 OVERDRIVE — ONE MISTAKE LOSES ' + BOB.Math2D.formatNumber(state.chain.totalHoldValue) + ' CHARTS.'
          : 'The fog took the last runner at chain x7. — Don\'t be the next.';
    } else if (findRecord && findRecord.value >= 50) {
      BOB.Camera.triggerShake(state.camera, 3.2, 0.16);
    }
  }

  BOB.register('ChainMilestones', {
    onFind: onFind
  });
})(window.BOB);
