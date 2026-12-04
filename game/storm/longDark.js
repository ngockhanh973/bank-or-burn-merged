(function (BOB) {
  'use strict';

  function finalizeRun(state, victory, endReason) {
    if (state.mode === 'debrief') return;

    var lostAtDark = 0;
    if (!victory && state.chain.totalHoldValue > 0) {
      lostAtDark = state.chain.totalHoldValue;
      BOB.ChainState.resetChain(state.chain);
    }

    state.stats.victory = !!victory;
    state.stats.endReason = endReason || (victory ? 'CHARTMASTER' : 'LONG_DARK');
    BOB.SolArc.addNote(state, state.clock.sol, victory ? 'Chartmaster ' + state.banked : 'Long Dark');

    var debrief = BOB.DebriefBuilder.build(state, lostAtDark);
    state.debrief = debrief;

    var saved = BOB.SaveRun.recordCompletedRun(debrief);
    state.isNewBest = saved.isNewBest;

    BOB.GameState.setMode(state, 'debrief');
    if (victory) {
      BOB.BankChime.playVictory();
    } else {
      BOB.StrandSting.playLongDark();
    }
  }

  function triggerVictory(state) {
    finalizeRun(state, true, 'CHARTMASTER');
  }

  function triggerLongDark(state) {
    var win = state.banked >= state.targetBanked;
    finalizeRun(state, win, win ? 'CHARTMASTER' : 'LONG_DARK');
  }

  BOB.register('LongDark', {
    triggerVictory: triggerVictory,
    triggerLongDark: triggerLongDark
  });
})(window.BOB);
