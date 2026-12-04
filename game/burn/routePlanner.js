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
    return picks.map(function (pick, index) {
      var band = bands[index];
      var cost = BOB.JumpCost ? BOB.JumpCost.costForBand(band, state) : { charts: index + 1, oil: [10, 7, 5][index] };
      var fogTier = pick.sys.currentFogTier || 1;
      var nextFind = BOB.ChainMultiplier
        ? BOB.ChainMultiplier.estimateNextFind(state.chain, fogTier)
        : 25;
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
        solCost: 0.2,
        path: [current, pick.sys.id],
        systems: [current, pick.sys.id],
        line: 'ROUTE ' + 'ABC'[index] + ' — ' + pick.sys.name.toUpperCase() + ' · BURN ' + cost.charts + ' · OIL ' + cost.oil + ' · FOG T' + fogTier + ' · NEXT FIND +' + nextFind
      };
    });
  }

  function bestRoute(state) {
    var routes = planRoutes(state);
    var best = routes[0] || null;
    var bestValue = -Infinity;
    for (var i = 0; i < routes.length; i++) {
      var value = routes[i].nextFind - routes[i].burnCharts * 20 - routes[i].oilCost;
      if (value > bestValue) { bestValue = value; best = routes[i]; }
    }
    return best;
  }

  BOB.register('RoutePlanner', {
    planRoutes: planRoutes,
    bestRoute: bestRoute
  });
})(window.BOB);
