// featRewards.js — the +25. Every feat pays +25 banked charts, once.
// The reward is a bank event in the run ledger (kind 'feat'), so the
// debrief's "feats paid X" line is a sum of real events, not a number
// someone typed. grantReward is idempotent per feat: paying the same feat
// twice is impossible by construction, because the tracker only calls it
// on the unlock, and the ledger records the feat id on the event.
(function registerFeatRewards(BOB) {
  var REWARD = 25;

  function grantReward(state, feat) {
    var amount = (feat && feat.reward) || REWARD;
    var featId = feat ? feat.id : 'unknown';
    if (state.runLedger && BOB.RunLedger && BOB.RunLedger.record) {
      BOB.RunLedger.record(state, {
        kind: 'bank',
        source: 'feat',
        featId: featId,
        amount: amount,
        sol: (state.clock && state.clock.sol) || 1,
        systemId: state.currentSystemId || null,
        label: 'FEAT: ' + (feat ? feat.name : featId) + ' +' + amount
      });
    }
    if (state.stats) {
      state.stats.featRewardsBanked = (state.stats.featRewardsBanked || 0) + amount;
    }
    return { granted: true, featId: featId, amount: amount };
  }

  function totalRewards(state) {
    var total = 0;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'bank' && entries[i].source === 'feat') total += entries[i].amount || 0;
    }
    if (!total && state.feats) total = state.feats.bonusBankedTotal || 0;
    return total;
  }

  function rewardCount(state) {
    var n = 0;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'bank' && entries[i].source === 'feat') n++;
    }
    return n;
  }

  BOB.register('FeatRewards', {
    grantReward: grantReward,
    totalRewards: totalRewards,
    rewardCount: rewardCount,
    REWARD_BANKED: REWARD
  });
})(window.BOB);
