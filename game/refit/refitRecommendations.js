// refitRecommendations.js — which refit should you buy next, and why.
// A recommendation is not a guess: it reads the run's own telemetry — how
// much oil you keep running out of, how many charts you burn per jump, how
// deep the fog is where you fly, how many times the fog stranded you — and
// ranks the next refit in each line by what that telemetry says you need.
// The shop shows the top recommendation with its reason in plain words.
(function registerRefitRecommendations(BOB) {
  function nextInEachLine(state) {
    var installed = (state.refits && state.refits.installedIds) || [];
    var lines = ['engine', 'tank', 'scanner', 'hull'];
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var next = BOB.RefitCatalog.nextForLine(lines[i], installed);
      if (next) out.push(next);
    }
    return out;
  }

  function scoreRefit(refit, state) {
    var stats = state.stats || {};
    var score = 10;
    var reasons = [];
    if (refit.line === 'engine') {
      var burned = stats.chartsBurned || 0;
      var jumps = stats.jumpsCount || 0;
      if (burned >= 10) { score += 30; reasons.push('you have burned ' + burned + ' charts on jumps'); }
      else if (jumps >= 3) { score += 15; reasons.push('you jump often — every chart saved is a chart banked'); }
      if (state.chain && state.chain.level >= 4) { score += 10; reasons.push('a big chain makes each burn hurt more'); }
    }
    if (refit.line === 'tank') {
      var bought = stats.oilBought || 0;
      var oil = state.oil || {};
      if (bought >= 40) { score += 30; reasons.push('you have bought ' + bought + ' oil already — carry more'); }
      if (oil.current <= 30) { score += 20; reasons.push('oil is low right now (' + (oil.current || 0) + ')'); }
      if (stats.strandsCount >= 1) { score += 10; reasons.push('running dry strands you — a bigger tank is insurance'); }
    }
    if (refit.line === 'scanner') {
      var deepest = stats.deepestFogTier || 1;
      if (deepest >= 4) { score += 25; reasons.push('you fly in fog tier ' + deepest + ' — see further, die less'); }
      var sites = stats.findsCount || 0;
      if (sites >= 10) { score += 10; reasons.push('you find a lot — a wider scan finds more'); }
    }
    if (refit.line === 'hull') {
      var strands = stats.strandsCount || 0;
      if (strands >= 1) { score += 35; reasons.push('you have stranded ' + strands + ' time' + (strands > 1 ? 's' : '') + ' — grace is worth more than speed'); }
      var worst = stats.worstStrand || 0;
      if (worst >= 200) { score += 15; reasons.push('your worst strand lost ' + worst + ' charts'); }
    }
    var spendable = 0;
    if (state.runLedger && state.runLedger.totals) spendable = state.runLedger.totals.spendable || 0;
    else spendable = state.banked || 0;
    if (refit.price > spendable) { score -= 50; reasons.push('costs ' + refit.price + ' — you can spend ' + spendable); }
    else if (refit.price <= spendable / 2) { score += 5; reasons.push('easily affordable'); }
    if (!reasons.length) reasons.push('solid next step for the ' + refit.line + ' line');
    return { refit: refit, score: score, reasons: reasons };
  }

  function recommendNext(state) {
    var candidates = nextInEachLine(state);
    var scored = candidates.map(function (refit) { return scoreRefit(refit, state); });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored;
  }

  function topRecommendation(state) {
    var ranked = recommendNext(state);
    if (!ranked.length) return null;
    var top = ranked[0];
    return {
      refitId: top.refit.id,
      name: top.refit.name,
      line: top.refit.line,
      tier: top.refit.tier,
      price: top.refit.price,
      score: top.score,
      reason: top.reasons[0] || '',
      reasons: top.reasons,
      lineText: 'RECOMMENDED: ' + top.refit.name.toUpperCase() + ' (' + top.refit.price + ') — ' + (top.reasons[0] || '')
    };
  }

  BOB.register('RefitRecommendations', {
    recommendNext: recommendNext,
    topRecommendation: topRecommendation,
    nextInEachLine: nextInEachLine,
    scoreRefit: scoreRefit
  });
})(window.BOB);
