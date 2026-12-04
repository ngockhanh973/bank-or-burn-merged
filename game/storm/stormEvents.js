(function (BOB) {
  'use strict';

  function onSolAdvance(state, newSol) {
    var sched = state.fogFront.schedule.bySol[newSol];
    if (sched) {
      state.storyBanner = sched.headline;
      BOB.DiscoveryLog.addEntry(state.discoveryLog, {
        sol: newSol,
        systemName: sched.targetSystem,
        text: 'S' + newSol + ' ' + sched.headline.replace(/^SOL \d+ — /, ''),
        type: 'sol'
      });
    }
    BOB.FeatTracker.evaluateAll(state, 'solAdvance', { sol: newSol });
  }

  BOB.register('StormEvents', {
    onSolAdvance: onSolAdvance
  });
})(window.BOB);
