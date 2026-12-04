(function (BOB) {
  'use strict';

  function getEffectiveSightRadius(state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var base = BOB.FogTiers.getTier(sys.currentFogTier).sightRadius;
    var scanMult = BOB.RefitEffects.getScannerRadiusMultiplier(state.refits);
    return Math.round(base * (0.75 + scanMult * 0.25));
  }

  function getSiteVisibility(state, site) {
    if (site.harvested) return 0;
    if (site.revealed) return 1.0;
    var d = BOB.Math2D.dist(state.ship.x, state.ship.y, site.x, site.y);
    var sight = getEffectiveSightRadius(state);
    if (d < sight * 0.65) return 1.0;
    if (d < sight) return BOB.Math2D.smoothstep(sight, sight * 0.65, d);
    return 0.28; // distant faint emerald shimmer so space always feels alive
  }

  BOB.register('FogVisibility', {
    getEffectiveSightRadius: getEffectiveSightRadius,
    getSiteVisibility: getSiteVisibility
  });
})(window.BOB);
