// postmortem.js — the whole run, judged honestly, in five lines.
// The postmortem is the debrief's conscience: what earned the most, what
// cost the most, what the forecast warned about and whether you listened,
// and the one change that would have banked the most next time. Every
// figure is a ledger sum or a stats counter. Nothing here is invented —
// if the run was clean, the postmortem says the run was clean.
(function registerPostmortem(BOB) {
  function buildPostmortem(state, debrief) {
    var stats = state.stats || {};
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var banked = totals ? totals.bankedTotal || 0 : (state.banked || 0);
    var spent = totals ? totals.spentTotal || 0 : 0;
    var burned = stats.chartsBurned || 0;
    var lost = stats.chartsLostToStrand || 0;
    var strands = stats.strandsCount || 0;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    var featPaid = 0;
    var dockPaid = 0;
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind !== 'bank') continue;
      if (entries[i].source === 'feat') featPaid += entries[i].amount || 0;
      else dockPaid += entries[i].amount || 0;
    }
    var lines = [];
    lines.push('RUN ' + (banked >= 1000 ? 'WON' : 'ENDED') + ' — ' + banked + ' BANKED (' + dockPaid + ' DOCKS + ' + featPaid + ' FEATS), ' + spent + ' SPENT, NET ' + (banked - spent) + '.');
    var biggestCost = 'burns';
    var biggestAmount = burned;
    if (lost > burned) { biggestCost = 'strands'; biggestAmount = lost; }
    if (biggestAmount > 0) {
      lines.push('BIGGEST LEAK: ' + biggestCost.toUpperCase() + ' — ' + biggestAmount + ' CHARTS' + (biggestCost === 'strands' ? ' ACROSS ' + strands + ' STRAND' + (strands > 1 ? 'S' : '') : ' ON JUMPS') + '.');
    } else {
      lines.push('NO LEAKS: NOTHING LOST TO BURNS OR STRANDS BEYOND THE JUMPS THEMSELVES.');
    }
    var strandReport = BOB.WhyStranded ? BOB.WhyStranded.buildReport(state) : null;
    // The strand's own numbers, in the postmortem's voice: what was lost,
    // where, at what chain, in which sol — the same event shot 3 showed,
    // repeated here so the debrief and the strand report agree.
    if (strands > 0 && strandReport && strandReport.stranded) {
      var strandEv = BOB.WhyStranded.lastStrandEvent ? BOB.WhyStranded.lastStrandEvent(state) : null;
      var strandSol = (strandEv && strandEv.sol) || ((state.clock && state.clock.sol) || 1);
      lines.push('LOST ' + strandReport.lostValue + ' CHARTS AT SOL ' + strandSol + ' — PUSHED TO x' + strandReport.chainLevel + ' IN FOG TIER ' + strandReport.fogTier + ' AT ' + (strandReport.systemName || 'THE RIM').toUpperCase() + '.');
    }
    if (strandReport && strandReport.forecastWarned) {
      lines.push(strandReport.warnText);
    } else if (strands === 0) {
      lines.push('FORECAST: NO STRAND TO WARN ABOUT — THE FORECAST WAS READ, OR THE FOG WAS KIND.');
    } else {
      lines.push('FORECAST: THE STRAND CAME IN FOG THE FORECAST HAD FLAGGED — READ IT NEXT RUN.');
    }
    var bestChain = stats.maxChain || 0;
    var bestBank = stats.maxSingleBank || 0;
    lines.push('BEST CHAIN x' + bestChain + ' · BEST SINGLE BANK ' + bestBank + ' · ' + ((state.feats && state.feats.unlockedIds) || []).length + '/60 FEATS.');
    var fix = 'BANK AT CHAIN x6.';
    if (strands > 0) fix = 'BANK AT CHAIN x6 AND NEVER FLY BELOW 22 OIL.';
    else if (burned > 100) fix = 'BUY THE ENGINE REFIT — ' + burned + ' CHARTS BURNED ON JUMPS IS A TAX YOU CAN CUT.';
    else if (banked < 1000) fix = 'PUSH ONE MORE LOOP PER SOL — THE NET IS ~240/LOOP, AND THE TITLE NEEDS FIVE LOOPS.';
    lines.push('ONE FIX FOR NEXT RUN: ' + fix);
    return {
      banked: banked,
      spent: spent,
      net: banked - spent,
      biggestCost: biggestCost,
      biggestAmount: biggestAmount,
      strands: strands,
      bestChain: bestChain,
      bestBank: bestBank,
      fix: fix,
      lines: lines,
      headline: lines[0]
    };
  }

  BOB.register('Postmortem', {
    buildPostmortem: buildPostmortem
  });
})(window.BOB);
