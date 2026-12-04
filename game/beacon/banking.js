(function (BOB) {
  'use strict';

  function bankHold(state) {
    var amount = state.chain.totalHoldValue;
    var count = state.chain.hold.length;
    var prevChain = state.chain.level;

    if (amount <= 0) {
      return { ok: false, banked: 0, reason: 'NO UNBANKED CHARTS IN HOLD' };
    }

    state.banked += amount;
    state.stats.banksCount += 1;
    state.onboarding.hasBankedFirst = true;
    if (amount > state.stats.maxSingleBank) {
      state.stats.maxSingleBank = amount;
    }

    if (state.localBeacon) {
      state.localBeacon.bankedHere += amount;
    }

    var beaconName = state.localBeacon ? state.localBeacon.name : 'Beacon';
    BOB.ChainState.resetChain(state.chain);

    BOB.FindPopups.spawn(
      state.findPopups,
      state.ship.x,
      state.ship.y - 38,
      'BANKED +' + BOB.Math2D.formatNumber(amount) + ' SAFE',
      BOB.CONST.PALETTE.lanternBright,
      1.9
    );

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: beaconName,
      text: 'S' + state.clock.sol + ' Banked +' + amount + ' at ' + beaconName + ' (chain x' + prevChain + ')',
      type: 'bank'
    });

    BOB.Events.emit('bank', {
      state: state,
      amount: amount,
      chartsCount: count,
      prevChain: prevChain,
      beaconName: beaconName
    });

    // Check CHARTMASTER victory condition (1,000 charts banked!)
    if (state.banked >= state.targetBanked && state.mode !== 'debrief') {
      BOB.LongDark.triggerVictory(state);
    }

    return { ok: true, banked: amount, prevChain: prevChain };
  }

  BOB.register('Banking', {
    bankHold: bankHold
  });
})(window.BOB);
