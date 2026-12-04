// siteSpawner.js — laying out the sites of a system.
// A system's four sites come from the catalog — their kinds, their
// names, their hash-placed positions. The spawner activates them: it
// sets the active system sites, and it decides which ones start
// revealed (the Glint, always — the first find should be findable) and
// which ones wait for the scan ping. Layout is deterministic per seed:
// the same run, the same sites, in the same places.
(function registerSiteSpawner(BOB) {
  function layoutSystemSites(state, systemId, rng) {
    var sites = (state.sites || []).filter(function (site) { return site.systemId === systemId; });
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.kindId === 'glint' && !site.harvested) site.revealed = true;
    }
    state.activeSystemSites = sites;
    return sites;
  }

  function spawnForSystem(state, systemId) {
    return layoutSystemSites(state, systemId, state.rng);
  }

  function unrevealedCount(state, systemId) {
    var n = 0;
    var sites = state.sites || [];
    for (var i = 0; i < sites.length; i++) {
      if (sites[i].systemId === systemId && !sites[i].harvested && !sites[i].revealed) n++;
    }
    return n;
  }

  BOB.register('SiteSpawner', {
    layoutSystemSites: layoutSystemSites,
    spawnForSystem: spawnForSystem,
    unrevealedCount: unrevealedCount
  });
})(window.BOB);
