// glintEntity.js — a glint, in the world: what it is, where it is.
// A glint is a find waiting to happen: a shape (diamond for a Glint,
// hex for a Cache, star for a Relic, ring for a Wonder), a color, a
// value, a pulse. This module answers the world's questions about a
// site: is it the nearest, how far, what shape does it wear. The
// drawing lives in glintRender; the facts live here.
(function registerGlintEntity(BOB) {
  function describe(site) {
    if (!site) return null;
    var kind = BOB.FindKinds ? BOB.FindKinds.getKind(site.kindId) : null;
    return {
      id: site.id,
      name: site.name,
      kindId: site.kindId,
      kindName: site.kindName,
      tier: site.tier || 1,
      baseValue: site.baseValue || 0,
      color: (kind && kind.color) || '#F5B942',
      shape: (kind && kind.shape) || 'diamond',
      revealed: !!site.revealed,
      harvested: !!site.harvested,
      harvestedByRival: !!site.harvestedByRival,
      line: (site.name || site.id).toUpperCase() + ' — ' + (site.kindName || '').toUpperCase() + ' (BASE ' + (site.baseValue || 0) + ')' + (site.harvested ? ' · TAKEN' : site.revealed ? ' · REVEALED' : ' · HIDDEN')
    };
  }

  function nearestRevealed(state) {
    var ship = state.ship || {};
    var best = null;
    var bestD = Infinity;
    var sites = state.activeSystemSites || [];
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.harvested || !site.revealed) continue;
      var dx = (ship.x || 0) - (site.x || 0);
      var dy = (ship.y || 0) - (site.y || 0);
      var d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = site; }
    }
    return best;
  }

  BOB.register('GlintEntity', {
    describe: describe,
    nearestRevealed: nearestRevealed
  });
})(window.BOB);
