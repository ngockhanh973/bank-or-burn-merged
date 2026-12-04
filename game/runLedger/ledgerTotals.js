// ledgerTotals.js — the ledger, read back as numbers a human can check.
// The debrief, the top bar, the win check and the balance sim all read
// the ledger through here, so they can never disagree with each other:
// one totals object, one per-sol table, one win threshold. recompute()
// rebuilds the totals from the raw entries — the audit path — and must
// always equal the running totals, or the ledger itself is broken.
(function registerLedgerTotals(BOB) {
  var TARGET = 1000;

  function getTotals(state) {
    var ledger = BOB.RunLedger.ensureLedger(state);
    return ledger.totals;
  }

  function perSol(state) {
    var gains = [0, 0, 0, 0, 0, 0];
    var spends = [0, 0, 0, 0, 0, 0];
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var sol = Math.max(1, Math.min(6, e.sol || 1));
      if (e.kind === 'bank') gains[sol - 1] += e.amount || 0;
      if (e.kind === 'spend') spends[sol - 1] += e.amount || 0;
    }
    var rows = [];
    var running = 0;
    for (var s = 0; s < 6; s++) {
      running += gains[s];
      rows.push({
        sol: s + 1,
        gain: gains[s],
        spent: spends[s],
        bankedEnd: running,
        net: gains[s] - spends[s]
      });
    }
    return rows;
  }

  function checkWin(state) {
    var totals = getTotals(state);
    var banked = totals.bankedTotal || 0;
    return {
      won: banked >= TARGET,
      banked: banked,
      target: TARGET,
      remaining: Math.max(0, TARGET - banked),
      progress: Math.min(1, banked / TARGET),
      line: banked >= TARGET
        ? 'CHARTMASTER — ' + banked + ' / ' + TARGET + '. THE TITLE IS YOURS.'
        : banked + ' / ' + TARGET + ' — ' + Math.max(0, TARGET - banked) + ' TO GO.'
    };
  }

  function auditTotals(state) {
    var ledger = BOB.RunLedger.ensureLedger(state);
    var running = ledger.totals;
    var rebuilt = BOB.RunLedger.recompute(state);
    var ok = running.bankedTotal === rebuilt.bankedTotal &&
      running.spentTotal === rebuilt.spentTotal &&
      running.spendable === rebuilt.spendable;
    var rows = perSol(state);
    var sum = 0;
    for (var i = 0; i < rows.length; i++) sum += rows[i].gain;
    var sumsOk = sum === rebuilt.bankedTotal;
    var monotonic = true;
    for (var j = 1; j < rows.length; j++) {
      if (rows[j].bankedEnd < rows[j - 1].bankedEnd) monotonic = false;
    }
    return {
      ok: ok && sumsOk && monotonic,
      runningEqualsRebuilt: ok,
      perSolSumsToHeadline: sumsOk,
      cumulativeMonotonic: monotonic,
      bankedTotal: rebuilt.bankedTotal,
      perSolSum: sum,
      line: ok && sumsOk && monotonic
        ? 'LEDGER AUDIT PASS — ' + rebuilt.bankedTotal + ' BANKED, PER-SOL SUMS MATCH, CUMULATIVE NEVER FALLS.'
        : 'LEDGER AUDIT FAIL — running=' + running.bankedTotal + ' rebuilt=' + rebuilt.bankedTotal + ' perSolSum=' + sum + ' monotonic=' + monotonic
    };
  }

  function summaryLines(state) {
    var totals = getTotals(state);
    var win = checkWin(state);
    return [
      'BANKED ' + totals.bankedTotal + ' · SPENT ' + totals.spentTotal + ' · SPENDABLE ' + totals.spendable,
      win.line,
      'BANKS ' + totals.banks + ' · FINDS ' + totals.finds + ' · STRANDS ' + totals.strands + ' · BURNED ' + totals.chartsBurned
    ];
  }

  BOB.register('LedgerTotals', {
    getTotals: getTotals,
    perSol: perSol,
    checkWin: checkWin,
    auditTotals: auditTotals,
    summaryLines: summaryLines,
    TARGET_BANKED: TARGET
  });
})(window.BOB);
