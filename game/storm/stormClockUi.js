(function (BOB) {
  'use strict';

  function getUrgency(clock) {
    var rem = clock.remainingSec;
    if (rem <= 60) {
      return {
        level: 'critical',
        color: BOB.CONST.PALETTE.coralBright,
        pulse: true
      };
    }
    if (rem <= 180) {
      return {
        level: 'warning',
        color: BOB.CONST.PALETTE.lanternGold,
        pulse: false
      };
    }
    return {
      level: 'steady',
      color: BOB.CONST.PALETTE.cream,
      pulse: false
    };
  }

  BOB.register('StormClockUi', {
    getUrgency: getUrgency
  });
})(window.BOB);
