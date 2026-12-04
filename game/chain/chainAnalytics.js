// chainAnalytics.js — what the chain is actually worth, in numbers the
// player can act on. The gamble of BANK OR BURN is a math problem the
// player solves by feel: each extra link multiplies the next find, each
// extra link risks everything in the hold. This module turns the run's
// ledger into that math — average find, chain efficiency, best loop, and
// the projection for the next loop — so the dilemma on the route card is
// never a guess.
(function registerChainAnalytics(BOB) {
  function findEvents(state) {
    var out = [];
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'find') out.push(entries[i]);
    }
    return out;
  }

  function summarize(state) {
    var finds = findEvents(state);
    var stats = state.stats || {};
    var totalFindValue = 0;
    var bestFind = 0;
    var bestChain = 0;
    var fog5Finds = 0;
    for (var i = 0; i < finds.length; i++) {
      totalFindValue += finds[i].value || 0;
      if ((finds[i].value || 0) > bestFind) bestFind = finds[i].value || 0;
      if ((finds[i].chainLevel || 0) > bestChain) bestChain = finds[i].chainLevel || 0;
      if ((finds[i].fogTier || 1) >= 5) fog5Finds++;
    }
    var avgFind = finds.length ? Math.round(totalFindValue / finds.length) : 0;
    var banked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal || 0 : (state.banked || 0);
    var burned = stats.chartsBurned || 0;
    var lost = stats.chartsLostToStrand || 0;
    var net = banked - burned - lost;
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var level = (state.chain && state.chain.level) || 0;
    var nextFind = (state.chain && typeof state.chain.nextFindValue === 'number') ? state.chain.nextFindValue : 0;
    return {
      finds: finds.length,
      totalFindValue: totalFindValue,
      avgFind: avgFind,
      bestFind: bestFind,
      bestChain: bestChain,
      fog5Finds: fog5Finds,
      banked: banked,
      burned: burned,
      lostToStrand: lost,
      net: net,
      holdValue: hold,
      chainLevel: level,
      nextFindValue: nextFind,
      strandRisk: level >= 6 ? 'HIGH — bank now, or lose ' + hold : level >= 4 ? 'RISING — the next link doubles the risk' : 'LOW — keep chaining',
      headline: 'CHAIN x' + level + ' — HOLD ' + hold + ' — AVG FIND ' + avgFind
    };
  }

  function projectNextLoop(state) {
    var summary = summarize(state);
    var fogTier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) fogTier = state.systems[i].currentFogTier || 1;
      }
    }
    var fogMult = [1, 1.25, 1.5, 1.75, 2][Math.max(0, Math.min(4, fogTier - 1))];
    var baseKind = 25;
    var loop = [];
    var value = 0;
    for (var link = 1; link <= 4; link++) {
      var findValue = Math.round(baseKind * link * fogMult);
      value += findValue;
      loop.push({ link: link, findValue: findValue, cumulative: value });
    }
    var burn = 2;
    var net = value - burn;
    return {
      fogTier: fogTier,
      fogMult: fogMult,
      steps: loop,
      gross: value,
      burnCost: burn,
      net: net,
      line: 'NEXT LOOP (4 LINKS, FOG T' + fogTier + '): +' + value + ' GROSS, -' + burn + ' BURN = +' + net + ' NET'
    };
  }

  function efficiency(state) {
    var summary = summarize(state);
    var gross = summary.totalFindValue;
    var lost = summary.lostToStrand + summary.burned;
    if (!gross) return { kept: 100, line: 'NOTHING FOUND YET — FLY TO A SITE AND SCAN' };
    var kept = Math.max(0, Math.round((gross - lost) / gross * 100));
    return {
      kept: kept,
      gross: gross,
      lost: lost,
      line: 'KEPT ' + kept + '% OF WHAT YOU FOUND — ' + lost + ' LOST TO BURNS AND STRANDS'
    };
  }

  BOB.register('ChainAnalytics', {
    summarize: summarize,
    projectNextLoop: projectNextLoop,
    efficiency: efficiency
  });
})(window.BOB);
