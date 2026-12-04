// rankCalculator.js — the rank, from the ledger, not from a mood.
// Ranks are thresholds on bankedTotal (lifetime banked charts, from the
// run ledger): under 250 you are a drifter, at 1,000 you are a
// CHARTMASTER. The old calculator handed out S on a fresh run with zero
// banked — this one cannot, because it reads the same ledger the debrief
// reads. A rank is a fact about the run, not a compliment.
(function registerRankCalculator(BOB) {
  var RANKS = [
    { min: 0, rank: 'D', title: 'DRIFTER', line: 'You flew. The fog kept the rest.' },
    { min: 250, rank: 'C', title: 'RUNNER', line: 'A real runner. The shoal knows your name now.' },
    { min: 500, rank: 'B', title: 'CHART-HAND', line: 'Halfway to the title, and the fog knows it too.' },
    { min: 750, rank: 'A', title: 'LANTERN-BEARER', line: 'One more loop and the title is yours.' },
    { min: 1000, rank: 'S', title: 'CHARTMASTER', line: '1,000 charts banked. The Long Dark can wait.' },
    { min: 1400, rank: 'S+', title: 'LEGEND OF THE SHOAL', line: 'Past the title and still flying. The fog writes songs about you.' }
  ];

  function bankedTotal(state) {
    if (state.runLedger && state.runLedger.totals) return state.runLedger.totals.bankedTotal || 0;
    return state.banked || 0;
  }

  function computeRank(state, debrief) {
    var banked = bankedTotal(state);
    var picked = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) {
      if (banked >= RANKS[i].min) picked = RANKS[i];
    }
    var next = null;
    for (var j = 0; j < RANKS.length; j++) {
      if (RANKS[j].min > banked) { next = RANKS[j]; break; }
    }
    var stats = state.stats || {};
    var strands = stats.strandsCount || 0;
    var cleanNote = '';
    if (banked >= 1000 && strands === 0) cleanNote = ' — CLEAN RUN, NO STRANDS';
    else if (strands > 0) cleanNote = ' — ' + strands + ' STRAND' + (strands > 1 ? 'S' : '');
    return {
      rank: picked.rank,
      title: picked.title,
      line: picked.line + cleanNote,
      banked: banked,
      target: 1000,
      nextRank: next ? next.rank : null,
      nextTitle: next ? next.title : null,
      nextAt: next ? next.min : null,
      toNext: next ? next.min - banked : 0,
      headline: picked.title + ' — ' + banked.toLocaleString('en-US') + ' CHARTS BANKED',
      strands: strands
    };
  }

  BOB.register('RankCalculator', {
    computeRank: computeRank,
    RANKS: RANKS
  });
})(window.BOB);
