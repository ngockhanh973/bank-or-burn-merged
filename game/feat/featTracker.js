(function (BOB) {
  'use strict';

  function createFeatState() {
    return {
      unlockedMap: Object.create(null),
      unlockedIds: [],
      bonusBankedTotal: 0
    };
  }

  function evaluateAll(state) {
    var catalog = BOB.FeatsCatalog.listAll();
    var newlyUnlocked = [];

    for (var i = 0; i < catalog.length; i++) {
      var f = catalog[i];
      if (state.feats.unlockedMap[f.id]) continue;
      if (f.check(state)) {
        state.feats.unlockedMap[f.id] = true;
        state.feats.unlockedIds.push(f.id);
        BOB.FeatRewards.grantReward(state, f);
        BOB.FeatToast.push(state.featToast, f.name, BOB.CONST.FEAT_REWARD_BANKED);
        newlyUnlocked.push(f);
      }
    }
    return newlyUnlocked;
  }

  BOB.register('FeatTracker', {
    createFeatState: createFeatState,
    evaluateAll: evaluateAll
  });
})(window.BOB);
