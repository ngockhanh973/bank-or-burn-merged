// fogVisibility.js — how far you can see, by tier.
// Fog hides sites: in tier 1 you see the whole system; in tier 5 you
// see a third of it, and the rest waits for the scan ping. Visibility
// is a radius multiplier on the scan — the ping still reaches full
// range, but the passive sight shrinks, so deep fog means scanning
// more, flying blinder, and trusting the ping. The Navigator's trait
// ("Fears the Dark") makes the scan itself slower in tiers 4–5.
(function registerFogVisibility(BOB) {
  var VIS = [1, 0.85, 0.7, 0.55, 0.4];

  function visibilityFor(tier) {
    var t = Math.max(1, Math.min(5, tier | 0));
    return VIS[t - 1];
  }

  function sightRadius(state) {
    var tier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) tier = state.systems[i].currentFogTier || 1;
      }
    }
    var base = 520;
    return Math.round(base * visibilityFor(tier));
  }

  function canSee(state, site) {
    var ship = state.ship || {};
    var radius = sightRadius(state);
    var dx = (ship.x || 0) - (site.x || 0);
    var dy = (ship.y || 0) - (site.y || 0);
    return dx * dx + dy * dy <= radius * radius;
  }

  BOB.register('FogVisibility', {
    visibilityFor: visibilityFor,
    sightRadius: sightRadius,
    canSee: canSee
  });
})(window.BOB);
