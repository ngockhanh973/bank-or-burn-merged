(function (BOB) {
  'use strict';

  function build(state, lostAtLongDark) {
    var rankInfo = BOB.RankCalculator.computeRank(state.banked, state.targetBanked);
    var siteMetrics = BOB.SiteMetrics.computeMetrics(state);
    var featProg = BOB.FeatProgress.getProgress(state);
    var postmortem = BOB.Postmortem.buildPostmortem(state, lostAtLongDark);

    var solsSummary = [];
    for (var i = 0; i < state.solArc.sols.length; i++) {
      var s = state.solArc.sols[i];
      var reached = s.sol <= state.clock.sol;
      solsSummary.push({
        sol: s.sol,
        reached: reached,
        bankedEnd: s.bankedEnd,
        bankedGain: s.bankedGain,
        peakChain: s.peakChain,
        note: s.note || (reached ? 'charted' : 'unreached')
      });
    }

    var headline = rankInfo.victory
      ? 'CHARTMASTER — ' + BOB.Math2D.formatNumber(state.banked) + ' CHARTS BANKED'
      : 'RUN COMPLETE — ' + BOB.Math2D.formatNumber(state.banked) + '/' + BOB.Math2D.formatNumber(state.targetBanked) + ' · RANK ' + rankInfo.rank;

    return {
      victory: rankInfo.victory,
      rank: rankInfo.rank,
      rankTitle: rankInfo.title,
      rankColor: rankInfo.color,
      headline: headline,
      banked: state.banked,
      targetBanked: state.targetBanked,
      sols: state.clock.sol,
      sitesFound: siteMetrics.harvested,
      sitesTotal: siteMetrics.total,
      bestChain: state.stats.maxChain,
      refitsInstalled: state.refits.installedIds.length,
      refitsTotal: BOB.RefitCatalog.listAll().length,
      featsUnlocked: featProg.unlocked,
      featsTotal: featProg.total,
      unlockedFeatIds: state.feats.unlockedIds.slice(),
      oilBought: state.stats.oilBought,
      chartsBurned: state.stats.chartsBurned,
      strandsCount: state.stats.strandsCount,
      chartsLostToStrand: state.stats.chartsLostToStrand,
      lostAtLongDark: lostAtLongDark || 0,
      timeline: solsSummary,
      postmortem: postmortem,
      nextRunTip: postmortem.fixLine
    };
  }

  BOB.register('DebriefBuilder', {
    build: build
  });
})(window.BOB);
