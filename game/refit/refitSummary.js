// refitSummary.js — the refit bay, summed up in one honest panel.
// The debrief, the dock screen and the forecast all ask the same question:
// what did the refits actually do for this run? This module answers it
// from the installed list and the run telemetry — money spent, capacity
// gained, burns saved — with every number traceable to the ledger.
(function registerRefitSummary(BOB) {
  function summarize(state) {
    var installed = (state.refits && state.refits.installedIds) || [];
    var refits = [];
    var totalSpent = 0;
    var byLine = { engine: 0, tank: 0, scanner: 0, hull: 0 };
    for (var i = 0; i < installed.length; i++) {
      var refit = BOB.RefitCatalog.getById(installed[i]);
      if (!refit) continue;
      refits.push(refit);
      totalSpent += refit.price;
      byLine[refit.line] = (byLine[refit.line] || 0) + 1;
    }
    var stats = state.stats || {};
    var jumps = stats.jumpsCount || 0;
    var burned = stats.chartsBurned || 0;
    var engineTier = 0;
    var tankCap = 0;
    var scanMult = 1;
    var driftCut = 0;
    for (var j = 0; j < refits.length; j++) {
      var r = refits[j];
      if (r.line === 'engine') engineTier = Math.max(engineTier, r.tier);
      if (r.line === 'tank') tankCap += r.effectValue;
      if (r.line === 'scanner') scanMult = Math.max(scanMult, r.effectValue);
      if (r.line === 'hull') driftCut = Math.max(driftCut, Math.round((1 - r.effectValue) * 100));
    }
    // The engine saves oil, not charts: each jump's oil cost was cut by
    // (1 - mult). Average base oil per jump is 7.33 (10/7/5 across the
    // three bands), so the saving is an estimate, and it says so.
    var oilSaved = 0;
    if (engineTier > 0 && jumps > 0) {
      var mult = engineTier === 1 ? 0.85 : engineTier === 2 ? 0.7 : 0.5;
      oilSaved = Math.round(jumps * 7.33 * (1 - mult));
    }
    var lines = [];
    lines.push(refits.length + ' of 12 refits installed — ' + totalSpent + ' charts spent');
    if (engineTier > 0) lines.push('Engine T' + engineTier + ' — thrust burns ' + Math.round((1 - (engineTier === 1 ? 0.85 : engineTier === 2 ? 0.7 : 0.5)) * 100) + '% less oil (~' + oilSaved + ' oil saved this run)');
    if (tankCap > 0) lines.push('Tank +' + tankCap + ' oil capacity — the long routes are open');
    if (scanMult > 1) lines.push('Scanner x' + scanMult.toFixed(2) + ' radius — the fog hides less');
    if (driftCut > 0) lines.push('Hull -' + driftCut + '% fog drift — the deep cannot move you');
    if (!refits.length) lines.push('No refits yet — the bay is waiting at any lit beacon');
    return {
      installedCount: refits.length,
      installedIds: installed.slice(),
      refits: refits,
      byLine: byLine,
      totalSpent: totalSpent,
      engineTier: engineTier,
      tankBonus: tankCap,
      scanMult: scanMult,
      driftCutPct: driftCut,
      oilSavedEstimate: oilSaved,
      lines: lines,
      headline: refits.length + '/12 REFITS — ' + totalSpent + ' SPENT'
    };
  }

  BOB.register('RefitSummary', {
    summarize: summarize
  });
})(window.BOB);
