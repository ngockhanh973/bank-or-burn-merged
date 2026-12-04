// rivalRoutes.js — where the rivals fly, and what they take.
// Each rival flies a fixed route through the shoal, one system per sol,
// and claims the best unharvested sites in the system they are in. A
// claimed site is gone: it is marked harvested with the rival's name, so
// the player who arrives late finds an empty berth and a name on it. The
// routes are printed on the chart — a rival's next system is never a
// secret, which is what makes racing them a decision instead of a lottery.
(function registerRivalRoutes(BOB) {
  var ROUTES = {
    vex: ['sys-02', 'sys-04', 'sys-10', 'sys-12', 'sys-01', 'sys-02'],
    iori: ['sys-03', 'sys-07', 'sys-09', 'sys-17', 'sys-23', 'sys-03'],
    sable: ['sys-07', 'sys-16', 'sys-20', 'sys-24', 'sys-08', 'sys-07']
  };

  function routeFor(rivalId) {
    return ROUTES[rivalId] || ROUTES.vex;
  }

  function advanceRoute(state, rival, sol) {
    var route = routeFor(rival.id);
    var next = route[(sol - 1) % route.length];
    rival.currentSystemId = next;
    rival.routeIndex = (sol - 1) % route.length;
    claimSites(state, rival, next, sol);
    return next;
  }

  function claimSites(state, rival, systemId, sol) {
    if (!state.sites || !state.rivals) return [];
    var claimed = [];
    var budget = rival.id === 'sable' ? 3 : 2;
    for (var i = 0; i < state.sites.length && claimed.length < budget; i++) {
      var site = state.sites[i];
      if (site.systemId !== systemId) continue;
      if (site.harvested) continue;
      if (site.tier < 3 && rival.id !== 'vex') continue;
      site.harvested = true;
      site.harvestedByRival = rival.id;
      site.harvestedAtSol = sol;
      state.rivals.claimedSiteIds[site.id] = rival.id;
      claimed.push(site);
    }
    if (claimed.length && state.currentSystemId === systemId) {
      state.rivals.encounters.push({
        sol: sol,
        rivalId: rival.id,
        kind: 'claim',
        text: rival.name + ' TOOK ' + claimed.length + ' SITE' + (claimed.length > 1 ? 'S' : '') + ' IN ' + systemName(state, systemId) + ' FIRST — ' + claimed.map(function (s) { return s.name; }).join(', ') + '.'
      });
    }
    return claimed;
  }

  function systemName(state, systemId) {
    if (!state.systems) return systemId;
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === systemId) return state.systems[i].name;
    }
    return systemId;
  }

  function rivalTargets(state, rivalId) {
    var route = routeFor(rivalId);
    var sol = (state.clock && state.clock.sol) || 1;
    return route[Math.min(route.length - 1, sol)];
  }

  BOB.register('RivalRoutes', {
    routeFor: routeFor,
    advanceRoute: advanceRoute,
    claimSites: claimSites,
    rivalTargets: rivalTargets,
    ROUTES: ROUTES
  });
})(window.BOB);
