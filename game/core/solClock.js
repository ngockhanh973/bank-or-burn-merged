(function (BOB) {
  'use strict';

  function createClock() {
    var total = BOB.CONST.TOTAL_SOLS * BOB.CONST.SOL_DURATION_SEC;
    return {
      elapsedSec: 0,
      totalSec: total,
      sol: 1,
      solProgress: 0,
      remainingSec: total,
      longDarkTriggered: false
    };
  }

  function syncDerived(clock) {
    var dur = BOB.CONST.SOL_DURATION_SEC;
    clock.elapsedSec = BOB.Math2D.clamp(clock.elapsedSec, 0, clock.totalSec);
    clock.remainingSec = Math.max(0, clock.totalSec - clock.elapsedSec);
    var solIndex = Math.floor(clock.elapsedSec / dur) + 1;
    clock.sol = Math.min(BOB.CONST.TOTAL_SOLS, solIndex);
    clock.solProgress = (clock.elapsedSec % dur) / dur;
    if (clock.remainingSec <= 0) {
      clock.sol = BOB.CONST.TOTAL_SOLS;
      clock.solProgress = 1;
    }
  }

  function advanceClock(clock, dtSec, state) {
    if (clock.longDarkTriggered) return false;
    var prevSol = clock.sol;
    clock.elapsedSec += dtSec;
    syncDerived(clock);

    if (clock.sol > prevSol) {
      for (var s = prevSol + 1; s <= clock.sol; s++) {
        BOB.Events.emit('solAdvance', { sol: s, state: state });
      }
    }

    if (clock.remainingSec <= 0 && !clock.longDarkTriggered) {
      clock.longDarkTriggered = true;
      BOB.Events.emit('longDark', { state: state });
      return true;
    }
    return false;
  }

  function advanceSolFraction(clock, solFraction, state) {
    return advanceClock(clock, solFraction * BOB.CONST.SOL_DURATION_SEC, state);
  }

  function formatCountdown(clock) {
    return 'LONG DARK IN ' + BOB.Math2D.formatClock(clock.remainingSec);
  }

  BOB.register('SolClock', {
    createClock: createClock,
    syncDerived: syncDerived,
    advanceClock: advanceClock,
    advanceSolFraction: advanceSolFraction,
    formatCountdown: formatCountdown
  });
})(window.BOB);
