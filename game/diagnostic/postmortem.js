(function (BOB) {
  'use strict';

  function buildPostmortem(state, lostAtLongDark) {
    var ws = state.stats.worstStrand;
    if (ws && ws.report) {
      return {
        hasLoss: true,
        headline:
          'LOST ' +
          BOB.Math2D.formatNumber(ws.lostValue) +
          ' CHARTS AT SOL ' +
          ws.sol +
          ' — PUSHED TO x' +
          ws.chainLevel +
          ' IN FOG TIER ' +
          ws.fogTier,
        detail: ws.report.forecastLine + ' · ' + ws.report.lastSafeChance,
        fixLine: ws.report.fixLine.replace(/^FIX:\s*/, 'NEXT RUN: ')
      };
    }

    if (lostAtLongDark > 0) {
      return {
        hasLoss: true,
        headline:
          'LONG DARK CLAIMED ' +
          BOB.Math2D.formatNumber(lostAtLongDark) +
          ' UNBANKED CHARTS AT SOL ' +
          state.clock.sol,
        detail: 'FORECAST WARNED SOL 6 CLOSURE — LAST SAFE CHANCE: DOCK WITH >00:45 REMAINING',
        fixLine: 'NEXT RUN: BANK FINAL HOLD BEFORE SOL 6 REACHES 00:45'
      };
    }

    return {
      hasLoss: false,
      headline:
        'ZERO STRANDS — BANKED ' +
        BOB.Math2D.formatNumber(state.banked) +
        ' CHARTS WITH PEAK CHAIN x' +
        state.stats.maxChain,
      detail: 'HEEDED FOG FORECAST · ' + state.stats.banksCount + ' CLEAN DOCKS · ' + state.stats.chartsBurned + ' CHARTS BURNED',
      fixLine: 'NEXT RUN: PUSH TIER 4-5 RELICS AT CHAIN x7 FOR FASTER CHARTMASTER'
    };
  }

  BOB.register('Postmortem', {
    buildPostmortem: buildPostmortem
  });
})(window.BOB);
