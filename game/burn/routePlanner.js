// routePlanner.js — the three routes, planned from where you are.
// From the current system, three routes: the nearest system (near, 1
// chart), a middle one (mid, 2 charts), a far one (far, 3 charts). Each
// route carries its burn, its oil, its fog tier, and its next-find
// estimate — the whole price, before the player chooses. The planner is
// pure: same state, same three routes, every time. The chart reads them;
// the loop flies them.
(function registerRoutePlanner(BOB) {
  function planRoutes(state) {
    var current = state.currentSystemId || 'sys-01';
    var systems = state.systems || [];
    var byId = {};
    for (var i = 0; i < systems.length; i++) byId[systems[i].id] = systems[i];
    var home = byId[current] || systems[0];
    var scored = [];
    for (var j = 0; j < systems.length; j++) {
      if (systems[j].id === current) continue;
      var dx = systems[j].mapX - home.mapX;
      var dy = systems[j].mapY - home.mapY;
      scored.push({ sys: systems[j], d: Math.sqrt(dx * dx + dy * dy) });
    }
    scored.sort(function (a, b) { return a.d - b.d; });
    var picks = [scored[0], scored[3], scored[7]].filter(Boolean);
    var bands = ['near', 'mid', 'far'];
    var solCosts = { near: 0.3, mid: 0.4, far: 0.2 };
    return picks.map(function (pick, index) {
      var band = bands[index];
      var cost = BOB.JumpCost ? BOB.JumpCost.costForBand(band, state) : { charts: index + 1, oil: [10, 7, 5][index] };
      var fogTier = pick.sys.currentFogTier || 1;
      // The next find is priced from the DESTINATION's own sites: the
      // average base of its unharvested sites, times the next chain
      // level, times the fog there. That is why the three routes print
      // three different numbers even in the same fog tier (audited
      // shot 2: +231 / +300 / +360, all T5). The figure is GROSS of
      // the burn + oil on the same card — the decision box's +252 is
      // a different site (the next find HERE, no jump), not this
      // number disagreeing with itself.
      var nextFind = 0;
      var destSites = (state.sites || []).filter(function (s) { return s.systemId === pick.sys.id && !s.harvested; });
      if (destSites.length) {
        var sum = 0;
        for (var k = 0; k < destSites.length; k++) sum += destSites[k].baseValue || 0;
        var avgBase = sum / destSites.length;
        var nextLevel = Math.min(8, ((state.chain && state.chain.level) || 0) + 1);
        nextFind = Math.round(avgBase * nextLevel * (BOB.ChainMultiplier ? BOB.ChainMultiplier.getFogMult(fogTier) : 1));
      } else if (BOB.ChainMultiplier) {
        nextFind = BOB.ChainMultiplier.estimateNextFind(state.chain, fogTier);
      } else {
        nextFind = 28;
      }
      return {
        id: 'ABC'[index],
        name: pick.sys.name,
        destSystemId: pick.sys.id,
        destName: pick.sys.name,
        band: band,
        burnCharts: cost.charts,
        oilCost: cost.oil,
        fogTier: fogTier,
        fogMult: BOB.ChainMultiplier ? BOB.ChainMultiplier.getFogMult(fogTier) : 1,
        nextFind: nextFind,
        distance: Math.round(pick.d),
        solCost: solCosts[band],
        path: [current, pick.sys.id],
        systems: [current, pick.sys.id],
        line: 'ROUTE ' + 'ABC'[index] + ' — ' + pick.sys.name.toUpperCase() + ' · BURN ' + cost.charts + ' · OIL ' + cost.oil + ' · FOG T' + fogTier + ' · NEXT FIND +' + nextFind + ' GROSS'
      };
    });
  }

  function bestRoute(state) {
    var routes = planRoutes(state);
    var best = routes[0] || null;
    var bestValue = -Infinity;
    // A burned chart costs what the lowest find in the hold is worth —
    // the burn takes the cheapest finds first.
    var lowestValue = 28;
    var hold = (state.chain && state.chain.hold) || [];
    for (var h = 0; h < hold.length; h++) {
      if ((hold[h].value || 0) > 0) lowestValue = Math.min(lowestValue, hold[h].value || 28);
    }
    for (var i = 0; i < routes.length; i++) {
      var value = routes[i].nextFind - routes[i].burnCharts * lowestValue - routes[i].oilCost;
      if (value > bestValue) { bestValue = value; best = routes[i]; }
    }
    return best;
  }

  BOB.register('RoutePlanner', {
    planRoutes: planRoutes,
    bestRoute: bestRoute
  });
})(window.BOB);
