// ledgerCore.js — the run ledger: the single source of truth for money.
// Every chart that enters or leaves the run is an entry in this append-only
// log. bankedTotal is the sum of bank entries — it can only grow, never
// fall, because a bank entry is never negative. spendable is bankedTotal
// minus spentTotal: buying oil or a refit spends from what you can spend,
// never from what you have banked. That one distinction is the whole fix
// for the old debrief, where a purchase made the cumulative total fall
// 630 to 555 and a victory bank multiplied the hold by the chain. The
// ledger has no multiplication and no subtraction from the total: it adds.
(function registerLedgerCore(BOB) {
  function createLedger() {
    return {
      entries: [],
      seq: 0,
      totals: {
        bankedTotal: 0,
        spentTotal: 0,
        spendable: 0,
        banks: 0,
        spends: 0,
        finds: 0,
        strands: 0,
        chartsBurned: 0,
        chartsLost: 0
      }
    };
  }

  function ensureLedger(state) {
    if (!state.runLedger) state.runLedger = createLedger();
    if (!state.runLedger.entries) state.runLedger.entries = [];
    if (!state.runLedger.totals) state.runLedger.totals = createLedger().totals;
    return state.runLedger;
  }

  function record(state, entry) {
    var ledger = ensureLedger(state);
    var e = {
      seq: ledger.seq++,
      kind: entry.kind || 'note',
      source: entry.source || '',
      amount: entry.amount || 0,
      sol: entry.sol || ((state.clock && state.clock.sol) || 1),
      systemId: entry.systemId || state.currentSystemId || null,
      label: entry.label || (entry.kind + ' ' + (entry.amount || 0))
    };
    if (typeof entry.value === 'number') e.value = entry.value;
    if (typeof entry.chainLevel === 'number') e.chainLevel = entry.chainLevel;
    if (typeof entry.fogTier === 'number') e.fogTier = entry.fogTier;
    if (entry.featId) e.featId = entry.featId;
    if (entry.siteId) e.siteId = entry.siteId;
    if (entry.refitId) e.refitId = entry.refitId;
    if (typeof entry.lostValue === 'number') e.lostValue = entry.lostValue;
    if (typeof entry.oilAt === 'number') e.oilAt = entry.oilAt;
    // The strand/bank reports read these back: a whitelist that drops
    // them makes the report fall back to the wrong system, the wrong
    // dry time, and "A BEACON" instead of the beacon's name.
    if (entry.beaconName) e.beaconName = entry.beaconName;
    if (entry.systemName) e.systemName = entry.systemName;
    if (typeof entry.drySec === 'number') e.drySec = entry.drySec;
    if (typeof entry.holdCount === 'number') e.holdCount = entry.holdCount;
    if (typeof entry.jumps === 'number') e.jumps = entry.jumps;
    ledger.entries.push(e);
    var t = ledger.totals;
    if (e.kind === 'bank') {
      t.bankedTotal += e.amount;
      t.banks++;
    } else if (e.kind === 'spend') {
      t.spentTotal += e.amount;
      t.spends++;
    } else if (e.kind === 'find') {
      t.finds++;
    } else if (e.kind === 'strand') {
      t.strands++;
      t.chartsLost += e.lostValue || e.amount || 0;
    } else if (e.kind === 'burn') {
      t.chartsBurned += e.amount || 0;
    }
    t.spendable = t.bankedTotal - t.spentTotal;
    state.banked = t.bankedTotal;
    return e;
  }

  function recompute(state) {
    var ledger = ensureLedger(state);
    var t = createLedger().totals;
    for (var i = 0; i < ledger.entries.length; i++) {
      var e = ledger.entries[i];
      if (e.kind === 'bank') { t.bankedTotal += e.amount; t.banks++; }
      else if (e.kind === 'spend') { t.spentTotal += e.amount; t.spends++; }
      else if (e.kind === 'find') { t.finds++; }
      else if (e.kind === 'strand') { t.strands++; t.chartsLost += e.lostValue || e.amount || 0; }
      else if (e.kind === 'burn') { t.chartsBurned += e.amount || 0; }
    }
    t.spendable = t.bankedTotal - t.spentTotal;
    ledger.totals = t;
    state.banked = t.bankedTotal;
    return t;
  }

  function entriesOfKind(state, kind) {
    var ledger = ensureLedger(state);
    var out = [];
    for (var i = 0; i < ledger.entries.length; i++) {
      if (ledger.entries[i].kind === kind) out.push(ledger.entries[i]);
    }
    return out;
  }

  BOB.register('RunLedger', {
    createLedger: createLedger,
    ensureLedger: ensureLedger,
    record: record,
    recompute: recompute,
    entriesOfKind: entriesOfKind
  });
})(window.BOB);
