// solArc.js — the arc: one row per sol, cumulative, never falling.
// This is the file that fixes the debrief's impossible numbers. The
// old base recorded a sol's banked end only when a bank happened in
// that sol — a sol with no bank recorded 0, so the timeline fell
// 630 -> 555 and the headline jumped +2,760 in a sol. A cumulative
// figure cannot fall and cannot jump; it can only carry forward.
// This module reads the ledger's banked total — the only number that
// counts — at every sol boundary. A sol with no bank carries the old
// number forward, verbatim. A sol with a bank records the new total.
// The gain for a sol is the new total minus the old total — never
// negative, never invented. The timeline sums exactly to the headline,
// because the headline IS the last row.
(function registerSolArc(BOB) {
  function createSolArc() {
    return {
      sols: [
        { sol: 1, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' },
        { sol: 2, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' },
        { sol: 3, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' },
        { sol: 4, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' },
        { sol: 5, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' },
        { sol: 6, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' }
      ],
      recordedFirstBank: false,
      recordedChain4: false,
      recordedChain8: false
    };
  }

  function ledgerTotal(state) {
    if (state.runLedger && state.runLedger.totals) return state.runLedger.totals.bankedTotal || 0;
    return state.banked || 0;
  }

  function recordSolMilestone(state, sol, peakChain) {
    if (!state.solArc) state.solArc = createSolArc();
    var arc = state.solArc;
    var index = Math.max(0, Math.min(5, (sol || 1) - 1));
    var row = arc.sols[index];
    var total = ledgerTotal(state);
    var prevTotal = index > 0 ? arc.sols[index - 1].bankedEnd : 0;
    row.bankedEnd = Math.max(prevTotal, total);
    row.bankedGain = Math.max(0, row.bankedEnd - prevTotal);
    row.peakChain = Math.max(row.peakChain || 0, peakChain || 0);
    var sys = null;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) sys = state.systems[i];
      }
    }
    row.fogTier = sys ? (sys.currentFogTier || 1) : 1;
    return row;
  }

  function recordBank(state, amount) {
    if (!state.solArc) state.solArc = createSolArc();
    var sol = (state.clock && state.clock.sol) || 1;
    var index = Math.max(0, Math.min(5, sol - 1));
    var row = state.solArc.sols[index];
    var total = ledgerTotal(state);
    var prevTotal = index > 0 ? state.solArc.sols[index - 1].bankedEnd : 0;
    row.bankedEnd = Math.max(prevTotal, total);
    row.bankedGain = Math.max(0, row.bankedEnd - prevTotal);
    state.solArc.recordedFirstBank = true;
    return row;
  }

  function addNote(state, sol, note) {
    if (!state.solArc) state.solArc = createSolArc();
    var index = Math.max(0, Math.min(5, (sol || 1) - 1));
    state.solArc.sols[index].note = note;
    return state.solArc.sols[index];
  }

  function totals(state) {
    var arc = state.solArc || createSolArc();
    var gains = 0;
    for (var i = 0; i < arc.sols.length; i++) gains += arc.sols[i].bankedGain || 0;
    return { total: arc.sols[5].bankedEnd, gains: gains, consistent: gains === arc.sols[5].bankedEnd };
  }

  // finalize: run at the end of the run, before the debrief is built.
  // Every row's bankedEnd becomes the running maximum so far — a sol
  // with no bank carries the old number forward, verbatim, and the
  // gains recompute from the carried-forward totals. After finalize,
  // the timeline is monotonic by construction, and its last row IS the
  // headline total.
  function finalize(state) {
    if (!state.solArc) state.solArc = createSolArc();
    var arc = state.solArc;
    var running = 0;
    var total = ledgerTotal(state);
    for (var i = 0; i < arc.sols.length; i++) {
      var row = arc.sols[i];
      var prev = running;
      running = Math.max(running, row.bankedEnd || 0);
      row.bankedEnd = running;
      row.bankedGain = Math.max(0, running - prev);
    }
    if (total > running) {
      var last = arc.sols[arc.sols.length - 1];
      last.bankedEnd = total;
      last.bankedGain = Math.max(0, total - (arc.sols.length > 1 ? arc.sols[arc.sols.length - 2].bankedEnd : 0));
    }
    return arc;
  }

  BOB.register('SolArc', {
    createSolArc: createSolArc,
    recordSolMilestone: recordSolMilestone,
    recordBank: recordBank,
    addNote: addNote,
    totals: totals,
    finalize: finalize
  });
})(window.BOB);
