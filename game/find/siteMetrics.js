(function (BOB) {
  'use strict';

  function computeMetrics(state) {
    var byTier = { Glint: 0, Cache: 0, Relic: 0, Wonder: 0 };
    var harvested = 0;
    for (var i = 0; i < state.sites.length; i++) {
      var s = state.sites[i];
      if (s.harvested) {
        harvested += 1;
        if (byTier[s.tier] !== undefined) byTier[s.tier] += 1;
      }
    }
    return {
      harvested: harvested,
      total: state.sites.length,
      byTier: byTier,
      systemsVisitedCount: Object.keys(state.stats.systemsVisited).length
    };
  }

  BOB.register('SiteMetrics', {
    computeMetrics: computeMetrics
  });
})(window.BOB);
