// fogHazards.js — what each tier does to you, besides paying you.
// The fog's price list: tier 1 is free, tier 3 halves your strand
// grace, tier 5 quarters it and pushes the ship. The hazard is the
// other half of the multiplier — the reason tier 5 pays double is that
// it strands you twice as fast. The strand module reads the grace
// factor; the drift module reads the push; the forecast prints both.
(function registerFogHazards(BOB) {
  var HAZARDS = [
    { tier: 1, graceFactor: 1, drift: 0, label: 'STILL WATER — NO HAZARD' },
    { tier: 2, graceFactor: 0.9, drift: 0, label: 'THIN FOG — GRACE x0.9' },
    { tier: 3, graceFactor: 0.75, drift: 0, label: 'THICK FOG — GRACE x0.75' },
    { tier: 4, graceFactor: 0.6, drift: 6, label: 'HARD FOG — GRACE x0.6, FOG DRIFT' },
    { tier: 5, graceFactor: 0.45, drift: 12, label: 'THE DEEP — GRACE x0.45, STRONG DRIFT' }
  ];

  function hazardFor(tier) {
    var t = Math.max(1, Math.min(5, tier | 0));
    return HAZARDS[t - 1];
  }

  function graceSeconds(state) {
    var tier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) tier = state.systems[i].currentFogTier || 1;
      }
    }
    // Grace is flat 2.2s, scaled by the fog tier only. The hull does not
    // extend grace — the hull fights the drift (see FogDrift), which is
    // the audited refit bay (951c6e8f).
    var base = 2.2;
    return base * hazardFor(tier).graceFactor;
  }

  BOB.register('FogHazards', {
    hazardFor: hazardFor,
    graceSeconds: graceSeconds,
    HAZARDS: HAZARDS
  });
})(window.BOB);
