// rivalLedger.js — the rivals' books, kept as honestly as yours.
// A rival's banked total is a sum of per-sol bank events, each with a
// sol, a system and a strand flag — the same shape as the player's
// ledger, so the standings board is a comparison of two honest sums, not
// of a sum against a number somebody typed. The per-sol table is what the
// debrief prints next to yours: same six sols, same arithmetic.
(function registerRivalLedger(BOB) {
  function recordBank(state, rival, sol) {
    if (!rival.ledger) rival.ledger = [];
    var banked = rival.perSol[sol - 1] || 0;
    rival.ledger.push({
      sol: sol,
      amount: banked,
      systemId: rival.currentSystemId || null,
      stranded: rival.strands > 0,
      label: rival.name + ' BANKED ' + banked + ' ON SOL ' + sol
    });
    return rival.ledger[rival.ledger.length - 1];
  }

  function totalBanked(rival) {
    var total = 0;
    var entries = rival.ledger || [];
    for (var i = 0; i < entries.length; i++) total += entries[i].amount || 0;
    if (!entries.length) total = rival.banked || 0;
    return total;
  }

  function perSolTable(rival) {
    var rows = [];
    var running = 0;
    for (var s = 0; s < 6; s++) {
      var gain = (rival.perSol && rival.perSol[s]) || 0;
      running += gain;
      rows.push({ sol: s + 1, gain: gain, bankedEnd: running });
    }
    return rows;
  }

  function auditRival(rival) {
    var sum = totalBanked(rival);
    var rows = perSolTable(rival);
    var rowSum = 0;
    for (var i = 0; i < rows.length; i++) rowSum += rows[i].gain;
    return {
      ok: sum === rowSum && sum === (rival.banked || 0),
      total: sum,
      rowSum: rowSum,
      banked: rival.banked || 0,
      line: sum === rowSum
        ? rival.name + ' LEDGER OK — ' + sum + ' BANKED, PER-SOL SUMS MATCH.'
        : rival.name + ' LEDGER MISMATCH — total ' + sum + ' rows ' + rowSum
    };
  }

  BOB.register('RivalLedger', {
    recordBank: recordBank,
    totalBanked: totalBanked,
    perSolTable: perSolTable,
    auditRival: auditRival
  });
})(window.BOB);
