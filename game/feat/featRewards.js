(function (BOB) {
  'use strict';

  function grantReward(state, feat) {
    var reward = BOB.CONST.FEAT_REWARD_BANKED;
    state.banked += reward;
    state.feats.bonusBankedTotal += reward;

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: 'Feat',
      text: 'S' + state.clock.sol + ' ' + feat.name + ' (+' + reward + ' banked)',
      type: 'feat',
      value: reward
    });

    if (state.banked >= state.targetBanked && state.mode !== 'debrief') {
      BOB.LongDark.triggerVictory(state);
    }
  }

  BOB.register('FeatRewards', {
    grantReward: grantReward
  });
})(window.BOB);
