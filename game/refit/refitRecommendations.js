(function (BOB) {
  'use strict';

  function recommendNextRefit(state) {
    var all = BOB.RefitShop.listAllWithStatus(state);
    var candidates = [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].status === 'buyable' || all[i].status === 'affordable_soon') {
        candidates.push(all[i].def);
      }
    }
    if (candidates.length === 0) return null;

    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    candidates.sort(function (a, b) {
      var scoreA = 0;
      var scoreB = 0;
      if (state.oil.current < 45 && (a.line === 'engine' || a.line === 'tank')) scoreA += 35;
      if (state.oil.current < 45 && (b.line === 'engine' || b.line === 'tank')) scoreB += 35;
      if (sys.currentFogTier >= 3 && a.line === 'hull') scoreA += 30;
      if (sys.currentFogTier >= 3 && b.line === 'hull') scoreB += 30;
      if (state.stats.findsCount < 10 && a.line === 'scanner') scoreA += 25;
      if (state.stats.findsCount < 10 && b.line === 'scanner') scoreB += 25;
      scoreA -= a.price * 0.08;
      scoreB -= b.price * 0.08;
      return scoreB - scoreA;
    });

    return candidates[0];
  }

  BOB.register('RefitRecommendations', {
    recommendNextRefit: recommendNextRefit
  });
})(window.BOB);
