// chainForecast.js — the next links, priced before you take them.
// The chain's future is arithmetic: the next find at level L+1 in fog
// tier T pays the average base times L+1 times the fog multiplier. This
// module prints that future as a short table — the next four links, each
// with its value and the running total — so the decision to push on is
// a decision about numbers the player has already seen, not about a
// feeling. It also prices the strand: the hold, lost in full, against
// the next find.
(function registerChainForecast(BOB) {
  function nextLinks(chain, fogTier, count) {
    var n = count || 4;
    var level = (chain && chain.level) || 0;
    var mult = BOB.ChainMultiplier ? BOB.ChainMultiplier.getFogMult(fogTier || 1) : 1;
    // 20 = weighted mean base of the real site mix (42x9 + 28x18 +
    // 18x32 + 8x52) / 96 = 19.5.
    var avgBase = 20;
    var out = [];
    var cumulative = 0;
    for (var i = 1; i <= n; i++) {
      var linkLevel = Math.min(8, level + i);
      var value = Math.round(avgBase * linkLevel * mult);
      cumulative += value;
      out.push({ link: linkLevel, findValue: value, cumulative: cumulative });
    }
    return out;
  }

  function pushVsBank(chain, fogTier) {
    var hold = (chain && chain.totalHoldValue) || 0;
    var level = (chain && chain.level) || 0;
    var next = nextLinks(chain, fogTier, 1)[0];
    var nextValue = next ? next.findValue : 0;
    return {
      bankNow: hold,
      pushNext: nextValue,
      strandLoss: hold,
      level: level,
      nextLevel: Math.min(8, level + 1),
      bankLine: 'BANK NOW +' + hold + ' SAFE',
      pushLine: 'PUSH ON +' + nextValue + ' — STRAND LOSES ' + hold,
      ratio: hold > 0 ? Math.round(nextValue / hold * 100) / 100 : 0,
      verdict: nextValue >= hold * 0.5
        ? 'THE NEXT FIND IS WORTH HALF THE HOLD — PUSH, BUT BANK NEXT SOL.'
        : 'THE NEXT FIND IS SMALL AGAINST THE HOLD — BANK NOW.'
    };
  }

  BOB.register('ChainForecast', {
    nextLinks: nextLinks,
    pushVsBank: pushVsBank
  });
})(window.BOB);
