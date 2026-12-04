(function (BOB) {
  'use strict';

  function getProgress(state) {
    var total = BOB.FeatsCatalog.listAll().length;
    var unlocked = state.feats.unlockedIds.length;
    return {
      unlocked: unlocked,
      total: total,
      badge: unlocked + '/' + total,
      pct: Math.round((unlocked / Math.max(1, total)) * 100)
    };
  }

  BOB.register('FeatProgress', {
    getProgress: getProgress
  });
})(window.BOB);
