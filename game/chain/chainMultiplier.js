// chainMultiplier.js — the multiplier: base x chain x fog, nothing else.
// A find's value is its kind's base value times the chain level it was
// found at times the fog multiplier where it was found. That is the
// whole formula — no hidden bonuses, no secret dice. A Cache (18) found
// at chain x7 in fog tier 3 pays 18 x 7 x 1.5 = 189 — shot 1's number.
// The chain is the gamble and the fog is the price of the deep:
// together they are why a Wonder (52) at x8 in tier 5 pays 52 x 8 x 2
// = 832 — and why losing a hold like that ends runs.
(function registerChainMultiplier(BOB) {
  var FOG_MULT = [1, 1.25, 1.5, 1.75, 2];

  function getFogMult(tier) {
    var t = Math.max(1, Math.min(5, tier | 0));
    return FOG_MULT[t - 1];
  }

  function computeFindValue(baseValue, chainLevel, fogTier) {
    var base = baseValue || 0;
    var level = Math.max(1, Math.min(8, chainLevel | 0 || 1));
    var mult = getFogMult(fogTier || 1);
    return Math.round(base * level * mult);
  }

  function estimateNextFind(chain, fogTier) {
    var level = Math.min(8, ((chain && chain.level) || 0) + 1);
    // 20 = weighted mean base of the real site mix (42x9 + 28x18 +
    // 18x32 + 8x52) / 96 = 19.5. The mix is skewed low (44% Glint), so
    // the uniform-tier mean of 28 would overestimate every next find.
    var avgBase = 20;
    return Math.round(avgBase * level * getFogMult(fogTier || 1));
  }

  function formatBreakdown(baseValue, chainLevel, fogTier) {
    var mult = getFogMult(fogTier || 1);
    var value = computeFindValue(baseValue, chainLevel, fogTier);
    return baseValue + ' x' + chainLevel + ' CHAIN x' + mult.toFixed(2) + ' FOG = ' + value;
  }

  BOB.register('ChainMultiplier', {
    getFogMult: getFogMult,
    computeFindValue: computeFindValue,
    estimateNextFind: estimateNextFind,
    formatBreakdown: formatBreakdown
  });
})(window.BOB);
