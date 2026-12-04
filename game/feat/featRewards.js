// featRewards.js — the +0. Feats pay nothing banked.
// The audit of the 951c6e8f base removed the old passive +25 banked per
// feat: feat money was invisible income — it landed in the banked total
// without a dock, without a decision, and the debrief's timeline could
// not show where it came from. The timeline is banks only. A feat is
// recognition: the toast, the count, the debrief line — never income.
// grantReward records the unlock in the run ledger as a 'feat' event
// (amount 0, so the ledger's banked total never moves) and is
// idempotent per feat, because the tracker only calls it on the unlock.
(function registerFeatRewards(BOB) {
  var REWARD = 0;

  function grantReward(state, feat) {
    var featId = feat ? feat.id : 'unknown';
    if (state.runLedger && BOB.RunLedger && BOB.RunLedger.record) {
      BOB.RunLedger.record(state, {
        kind: 'feat',
        source: 'feat',
        featId: featId,
        amount: 0,
        sol: (state.clock && state.clock.sol) || 1,
        systemId: state.currentSystemId || null,
        label: 'FEAT: ' + (feat ? feat.name : featId)
      });
    }
    if (state.stats) {
      state.stats.featsUnlocked = (state.stats.featsUnlocked || 0) + 1;
    }
    return { granted: true, featId: featId, amount: 0 };
  }

  function totalRewards(state) {
    return 0;
  }

  function rewardCount(state) {
    var n = 0;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'feat') n++;
    }
    if (!n && state.feats && state.feats.unlockedIds) n = state.feats.unlockedIds.length;
    return n;
  }

  BOB.register('FeatRewards', {
    grantReward: grantReward,
    totalRewards: totalRewards,
    rewardCount: rewardCount,
    REWARD_BANKED: REWARD
  });
})(window.BOB);
