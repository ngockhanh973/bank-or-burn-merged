(function (BOB) {
  'use strict';

  function getNearestRevealedTarget(state) {
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var s = state.activeSystemSites[i];
      if (s.harvested) continue;
      if (!s.revealed && state.onboarding.hasFoundFirst) continue;
      var d = BOB.Math2D.dist(state.ship.x, state.ship.y, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    if (!best) {
      var fallback = BOB.SiteState.findNearestOpenSite(state);
      if (fallback) {
        best = fallback.site;
        bestDist = fallback.dist;
      }
    }
    return best
      ? {
          site: best,
          dist: bestDist,
          angle: BOB.Math2D.angleTo(state.ship.x, state.ship.y, best.x, best.y)
        }
      : null;
  }

  BOB.register('GlintBeaconCue', {
    getNearestRevealedTarget: getNearestRevealedTarget
  });
})(window.BOB);
