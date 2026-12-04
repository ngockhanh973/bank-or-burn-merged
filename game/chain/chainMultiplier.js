// chainMultiplier.js — the multiplier: base x chain x fog, nothing else.
// A find's value is its kind's base value times the chain level it was
// found at times the fog multiplier where it was found. That is the
// whole formula — no hidden bonuses, no secret dice. A Glint (10) found
// at chain x6 in fog tier 4 pays 10 x 6 x 1.75 = 105. The chain is the
// gamble and the fog is the price of the deep: together they are why a
// Wonder (120) at x8 in tier 5 pays 1,920 — and why losing a hold like
// that ends runs.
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
    var avgBase = 25;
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
