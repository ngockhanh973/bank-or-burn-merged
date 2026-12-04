// siteState.js — one site, and the three questions about it.
// Is it harvested? Is it revealed? Can it be harvested now? Three
// questions, three functions, no surprises. A site can be harvested
// when it is revealed, not yet harvested, and the ship is close — the
// loop checks the distance, this module checks the rest. A rival's
// claim marks it harvested, and harvested is harvested, whoever did it.
(function registerSiteState(BOB) {
  function isHarvested(site) {
    return !!(site && site.harvested);
  }

  function isRevealed(site) {
    return !!(site && site.revealed);
  }

  function reveal(site) {
    if (!site) return false;
    site.revealed = true;
    return true;
  }

  function canHarvest(state, site) {
    if (!site || site.harvested || !site.revealed) return false;
    var ship = state.ship || {};
    var dx = (ship.x || 0) - (site.x || 0);
    var dy = (ship.y || 0) - (site.y || 0);
    return dx * dx + dy * dy <= 62 * 62;
  }

  function describe(site) {
    if (!site) return 'NO SITE';
    var status = site.harvested
      ? (site.harvestedByRival ? 'TAKEN BY RIVAL' : 'HARVESTED +' + (site.harvestedValue || 0))
      : site.revealed ? 'REVEALED — ' + (site.kindName || '') + ' (BASE ' + (site.baseValue || 0) + ')' : 'HIDDEN — SCAN TO REVEAL';
    return (site.name || site.id) + ' — ' + status;
  }

  BOB.register('SiteState', {
    isHarvested: isHarvested,
    isRevealed: isRevealed,
    reveal: reveal,
    canHarvest: canHarvest,
    describe: describe
  });
})(window.BOB);
