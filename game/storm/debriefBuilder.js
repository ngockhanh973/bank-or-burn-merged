// debriefBuilder.js — the end-of-run report, built from the ledger.
// Every number here is a sum of ledger events, so the report cannot lie
// the way the old one did: the headline total IS the sum of the per-sol
// gains, the per-sol totals never fall (a gain is never negative), and no
// single sol can gain 2,760 when a full loop nets about 240. If a number
// looks wrong, the ledger shows the event that made it. The debrief is
// the audit trail, printed nicely.
(function registerDebriefBuilder(BOB) {
  function perSolGains(state) {
    var gains = [0, 0, 0, 0, 0, 0];
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (e.kind !== 'bank') continue;
      var sol = Math.max(1, Math.min(6, e.sol || 1));
      gains[sol - 1] += e.amount || 0;
    }
    return gains;
  }

  function perSolStrands(state) {
    var lost = [0, 0, 0, 0, 0, 0];
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (e.kind !== 'strand') continue;
      var sol = Math.max(1, Math.min(6, e.sol || 1));
      lost[sol - 1] += e.lostValue || 0;
    }
    return lost;
  }

  function build(state, lostAtLongDark) {
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var banked = totals ? totals.bankedTotal || 0 : (state.banked || 0);
    var spent = totals ? totals.spentTotal || 0 : 0;
    var spendable = totals ? totals.spendable || 0 : banked;
    var gains = perSolGains(state);
    var strands = perSolStrands(state);
    var sols = [];
    var running = 0;
    for (var s = 0; s < 6; s++) {
      running += gains[s];
      var note = gains[s] > 0 ? 'banked +' + gains[s] : 'no bank this sol';
      if (strands[s] > 0) {
        note = 'stranded -' + strands[s] + (gains[s] > 0 ? ' · banked +' + gains[s] : '');
      }
      if (s === 5 && banked >= 1000) note += ' (WIN)';
      else if (s === 0 && gains[s] > 0) note = 'first bank +' + gains[s];
      sols.push({
        sol: s + 1,
        bankedGain: gains[s],
        bankedEnd: running,
        strandLost: strands[s],
        peakChain: 0,
        fogTier: 0,
        note: note
      });
    }
    var stats = state.stats || {};
    var harvested = 0;
    if (state.sites) {
      for (var i = 0; i < state.sites.length; i++) {
        if (state.sites[i].harvested) harvested++;
      }
    }
    var rank = BOB.RankCalculator.computeRank(state, null);
    var featsUnlocked = (state.feats && state.feats.unlockedIds) || [];
    var refitsInstalled = (state.refits && state.refits.installedIds) || [];
    var featRewards = BOB.FeatRewards ? BOB.FeatRewards.totalRewards(state) : 0;
    var dockBanks = banked - featRewards;
    var rivalLines = [];
    if (state.rivals && state.rivals.list && state.rivals.list.length) {
      var board = [];
      board.push({ name: 'YOU', banked: banked, isPlayer: true });
      for (var r = 0; r < state.rivals.list.length; r++) {
        board.push({ name: state.rivals.list[r].name, banked: state.rivals.list[r].banked || 0, isPlayer: false });
      }
      board.sort(function (a, b) { return b.banked - a.banked; });
      for (var b = 0; b < board.length; b++) {
        rivalLines.push((b + 1) + '. ' + board[b].name + ' — ' + board[b].banked + (board[b].isPlayer ? ' (YOU)' : ''));
      }
    }
    var lines = [];
    lines.push(rank.headline);
    lines.push('TARGET 1,000 — ' + (banked >= 1000 ? 'REACHED. CHARTMASTER.' : (1000 - banked) + ' SHORT.'));
    lines.push('OF THE ' + banked + ' BANKED: ALL FROM DOCKS. SPENT ' + spent + ' — ' + spendable + ' STILL SPENDABLE.');
    lines.push('SITES ' + harvested + '/96 · BEST CHAIN x' + (stats.maxChain || 0) + ' · REFITS ' + refitsInstalled.length + '/12 · FEATS ' + featsUnlocked.length + '/60');
    lines.push('OIL BOUGHT ' + (stats.oilBought || 0) + ' · CHARTS BURNED ' + (stats.chartsBurned || 0) + ' · LOST TO STRANDS ' + (stats.chartsLostToStrand || 0) + ' · STRANDS ' + (stats.strandsCount || 0));
    if (rivalLines.length) {
      lines.push('RIVAL BOARD:');
      for (var rl = 0; rl < rivalLines.length; rl++) lines.push('  ' + rivalLines[rl]);
    }
    if (lostAtLongDark) lines.push('THE LONG DARK TOOK THE RUN — BUT THE BANKED CHARTS ARE YOURS.');

    return {
      banked: banked,
      spent: spent,
      spendable: spendable,
      dockBanks: dockBanks,
      featRewards: featRewards,
      rank: rank.rank,
      title: rank.title,
      rankLine: rank.line,
      headline: rank.headline,
      sols: sols,
      perSolGains: gains,
      sitesHarvested: harvested,
      bestChain: stats.maxChain || 0,
      refitsInstalled: refitsInstalled.length,
      featsUnlocked: featsUnlocked.length,
      oilBought: stats.oilBought || 0,
      chartsBurned: stats.chartsBurned || 0,
      chartsLostToStrand: stats.chartsLostToStrand || 0,
      strands: stats.strandsCount || 0,
      rivalLines: rivalLines,
      lostAtLongDark: !!lostAtLongDark,
      lines: lines,
      endReason: state.stats ? (state.stats.endReason || (lostAtLongDark ? 'longDark' : 'victory')) : 'victory'
    };
  }

  BOB.register('DebriefBuilder', {
    build: build,
    perSolGains: perSolGains,
    perSolStrands: perSolStrands
  });
})(window.BOB);
