// fogTiers.js — the five fog tiers: what each one pays, and what it costs.
// Tier 1 is still water (x1.00). Tier 5 is the deep (x2.00 — double
// pay, double bite). The tier is the game's difficulty and its reward
// in one number: deeper fog pays more because it strands more. Every
// find, every route card, every forecast line reads its multiplier
// from here.
(function registerFogTiers(BOB) {
  var TIERS = [
    { tier: 1, mult: 1, label: 'STILL WATER', color: '#7FE08A', desc: 'Calm. Finds pay x1.00.' },
    { tier: 2, mult: 1.25, label: 'THIN FOG', color: '#B8D97A', desc: 'Thin fog. Finds pay x1.25.' },
    { tier: 3, mult: 1.5, label: 'THICK FOG', color: '#F5B942', desc: 'Thick fog. Finds pay x1.50.' },
    { tier: 4, mult: 1.75, label: 'HARD FOG', color: '#FF7B54', desc: 'Hard fog. Finds pay x1.75.' },
    { tier: 5, mult: 2, label: 'THE DEEP', color: '#E4572E', desc: 'The deep. Finds pay x2.00 — and the fog bites twice as hard.' }
  ];

  function getTier(tierOrSystem) {
    var t = 1;
    if (typeof tierOrSystem === 'number') t = tierOrSystem;
    else if (tierOrSystem && typeof tierOrSystem.currentFogTier === 'number') t = tierOrSystem.currentFogTier;
    else if (tierOrSystem && typeof tierOrSystem.baseFogTier === 'number') t = tierOrSystem.baseFogTier;
    t = Math.max(1, Math.min(5, t | 0));
    return TIERS[t - 1];
  }

  function listTiers() {
    return TIERS.slice();
  }

  function multFor(tier) {
    return getTier(tier).mult;
  }

  BOB.register('FogTiers', {
    getTier: getTier,
    listTiers: listTiers,
    multFor: multFor,
    TIERS: TIERS
  });
})(window.BOB);
