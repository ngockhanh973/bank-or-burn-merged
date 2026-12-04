(function (BOB) {
  'use strict';

  function getSitesForSystem(state, systemId) {
    var out = [];
    for (var i = 0; i < state.sites.length; i++) {
      if (state.sites[i].systemId === systemId) {
        out.push(state.sites[i]);
      }
    }
    return out;
  }

  function countHarvested(state) {
    var n = 0;
    for (var i = 0; i < state.sites.length; i++) {
      if (state.sites[i].harvested) n += 1;
    }
    return n;
  }

  function countOpenInSystem(state, systemId) {
    var n = 0;
    for (var i = 0; i < state.sites.length; i++) {
      var s = state.sites[i];
      if (s.systemId === systemId && !s.harvested) n += 1;
    }
    return n;
  }

  function findNearestOpenSite(state) {
    var best = null;
    var bestD = Infinity;
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var s = state.activeSystemSites[i];
      if (s.harvested) continue;
      var d = BOB.Math2D.dist(state.ship.x, state.ship.y, s.x, s.y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best ? { site: best, dist: bestD } : null;
  }

  BOB.register('SiteState', {
    getSitesForSystem: getSitesForSystem,
    countHarvested: countHarvested,
    countOpenInSystem: countOpenInSystem,
    findNearestOpenSite: findNearestOpenSite
  });
})(window.BOB);
