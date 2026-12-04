(function (BOB) {
  'use strict';

  function computeRank(banked, target) {
    var goal = target || BOB.CONST.TARGET_BANKED;
    if (banked >= goal) {
      return { rank: 'S', title: 'CHARTMASTER', victory: true, color: BOB.CONST.PALETTE.lanternGold };
    }
    if (banked >= 750) {
      return { rank: 'A', title: 'MASTER RUNNER', victory: false, color: BOB.CONST.PALETTE.glintGreen };
    }
    if (banked >= 500) {
      return { rank: 'B', title: 'LANTERN PILOT', victory: false, color: BOB.CONST.PALETTE.cream };
    }
    if (banked >= 250) {
      return { rank: 'C', title: 'SHOAL SCOUT', victory: false, color: BOB.CONST.PALETTE.creamSoft };
    }
    return { rank: 'D', title: 'FOG DRIFTER', victory: false, color: BOB.CONST.PALETTE.coralBright };
  }

  BOB.register('RankCalculator', {
    computeRank: computeRank
  });
})(window.BOB);
