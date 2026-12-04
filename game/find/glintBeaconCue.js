// glintBeaconCue.js — the cue: an arrow to the nearest unrevealed glint.
// When the player has nothing to fly to, the game points: a small gold
// arrow at the screen edge, aimed at the nearest revealed site, with
// the distance in units. It is the onboarding made visible — the first
// five seconds, as an arrow — and it quiets once the chain starts,
// because a player with a chain knows where they are going.
(function registerGlintBeaconCue(BOB) {
  function nearestTarget(state) {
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
    if (!best) return null;
    return {
      site: best,
      distance: Math.round(Math.sqrt(bestD)),
      angle: Math.atan2(best.y - (ship.y || 0), best.x - (ship.x || 0)),
      line: (best.name || '').toUpperCase() + ' — ' + Math.round(Math.sqrt(bestD)) + 'U'
    };
  }

  function cueFor(state) {
    var chain = state.chain || {};
    if ((chain.level || 0) > 0) return null;
    var target = nearestTarget(state);
    if (!target) return null;
    var onboarding = state.onboarding || {};
    if (onboarding.hasFoundFirst) return null;
    return target;
  }

  BOB.register('GlintBeaconCue', {
    nearestTarget: nearestTarget,
    cueFor: cueFor
  });
})(window.BOB);
