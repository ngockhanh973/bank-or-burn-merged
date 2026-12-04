(function (BOB) {
  'use strict';

  function createLedger() {
    return {
      entries: [],
      totalChartsBurned: 0,
      totalChartValueBurned: 0,
      farJumps: 0
    };
  }

  function recordJump(ledger, entry) {
    ledger.entries.push(entry);
    ledger.totalChartsBurned += entry.chartsBurned;
    ledger.totalChartValueBurned += entry.valueBurned || 0;
    if (entry.band === 'far') {
      ledger.farJumps += 1;
    }
  }

  function getRecentJumps(ledger, count) {
    var n = count || 3;
    return ledger.entries.slice(Math.max(0, ledger.entries.length - n));
  }

  function countRecentRiskyJumps(ledger, sol) {
    var count = 0;
    for (var i = ledger.entries.length - 1; i >= 0; i--) {
      var e = ledger.entries[i];
      if (sol - e.sol <= 1) {
        count += 1;
      } else {
        break;
      }
    }
    return count;
  }

  BOB.register('BurnLedger', {
    createLedger: createLedger,
    recordJump: recordJump,
    getRecentJumps: getRecentJumps,
    countRecentRiskyJumps: countRecentRiskyJumps
  });
})(window.BOB);
