// siteMetrics.js — the sites, counted: how many, where, worth what.
// Ninety-six sites, four per system. The metrics count them: harvested
// and open, by tier, by system, and the value still out there. The
// debrief's "sites 41/96" is this count — harvested by the player only,
// never by a rival — and the star chart's "sites open" is the same
// number from the other side.
(function registerSiteMetrics(BOB) {
  function metrics(state) {
    var sites = state.sites || [];
    var harvested = 0;
    var rivalTaken = 0;
    var open = 0;
    var byTier = { 1: 0, 2: 0, 3: 0, 4: 0 };
    var openValue = 0;
    var harvestedValue = 0;
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.harvested) {
        if (site.harvestedByRival) rivalTaken++;
        else {
          harvested++;
          harvestedValue += site.harvestedValue || site.baseValue || 0;
        }
        byTier[site.tier || 1] = (byTier[site.tier || 1] || 0) + 1;
      } else {
        open++;
        openValue += site.baseValue || 0;
      }
    }
    return {
      total: sites.length,
      harvested: harvested,
      rivalTaken: rivalTaken,
      open: open,
      byTier: byTier,
      openValue: openValue,
      harvestedValue: harvestedValue,
      line: 'SITES ' + harvested + '/' + sites.length + ' — ' + open + ' OPEN (' + openValue + ' BASE VALUE LEFT), RIVALS TOOK ' + rivalTaken
    };
  }

  function systemMetrics(state, systemId) {
    var sites = (state.sites || []).filter(function (s) { return s.systemId === systemId; });
    var harvested = 0;
    var open = 0;
    for (var i = 0; i < sites.length; i++) {
      if (sites[i].harvested && !sites[i].harvestedByRival) harvested++;
      else if (!sites[i].harvested) open++;
    }
    return { total: sites.length, harvested: harvested, open: open };
  }

  BOB.register('SiteMetrics', {
    metrics: metrics,
    systemMetrics: systemMetrics
  });
})(window.BOB);
