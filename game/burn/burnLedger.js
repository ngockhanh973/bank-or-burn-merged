// burnLedger.js — the burn log: every jump, what it cost, where it went.
// The run ledger counts money; the burn ledger counts jumps. Each entry
// is one jump: the sol, the band, the charts burned, the oil burned, the
// systems it joined. Far jumps are counted separately, because reaching
// tier 5 is a deed worth counting. The totals here feed the debrief's
// "charts burned" line and the BURN feats — and they are sums of entries,
// never typed numbers.
(function registerBurnLedger(BOB) {
  function recordBurn(state, route, cost) {
    if (!state.burnLedger) {
      state.burnLedger = { entries: [], totalChartsBurned: 0, totalChartValueBurned: 0, farJumps: 0 };
    }
    var entry = {
      sol: (state.clock && state.clock.sol) || 1,
      band: (route && route.band) || 'near',
      charts: (cost && cost.charts) || 0,
      oil: (cost && cost.oil) || 0,
      from: state.currentSystemId || null,
      to: (route && route.destSystemId) || null,
      label: 'JUMP ' + ((route && route.band) || 'near').toUpperCase() + ' — BURN ' + ((cost && cost.charts) || 0) + ' CHARTS, ' + ((cost && cost.oil) || 0) + ' OIL'
    };
    state.burnLedger.entries.push(entry);
    state.burnLedger.totalChartsBurned += entry.charts;
    state.burnLedger.totalChartValueBurned += entry.charts;
    if (entry.band === 'far') state.burnLedger.farJumps++;
    return entry;
  }

  function totals(state) {
    var ledger = state.burnLedger || { entries: [], totalChartsBurned: 0, totalChartValueBurned: 0, farJumps: 0 };
    return {
      jumps: ledger.entries.length,
      chartsBurned: ledger.totalChartsBurned || 0,
      farJumps: ledger.farJumps || 0,
      line: ledger.entries.length + ' JUMPS — ' + (ledger.totalChartsBurned || 0) + ' CHARTS BURNED, ' + (ledger.farJumps || 0) + ' FAR'
    };
  }

  BOB.register('BurnLedger', {
    recordBurn: recordBurn,
    totals: totals
  });
})(window.BOB);
