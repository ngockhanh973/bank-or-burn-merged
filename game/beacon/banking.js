// banking.js — banking: the hold becomes the total, once, exactly.
// Banking is the safest action in the game, and the simplest: the
// hold's value moves into the banked total, the chain resets, and the
// beacon records it. The banked total only ever grows — banking adds,
// never subtracts, never multiplies. The hold value is already
// chain-multiplied at collection, so banking it again at the chain
// level would count the gamble twice; this module banks it once. The
// ledger wrapper records the bank as an event, so the debrief can show
// exactly which dock paid what.
(function registerBanking(BOB) {
  function bankHold(state) {
    var chain = state.chain || {};
    var amount = chain.totalHoldValue || 0;
    if (amount <= 0) return 0;
    state.banked = (state.banked || 0) + amount;
    var ship = state.ship || {};
    var beacon = null;
    if (ship.dockedBeaconId) {
      beacon = BOB.BeaconState ? BOB.BeaconState.getBeaconById(state, ship.dockedBeaconId) : null;
    }
    if (beacon) {
      beacon.bankedHere = (beacon.bankedHere || 0) + amount;
    }
    if (state.stats) {
      state.stats.banksCount = (state.stats.banksCount || 0) + 1;
      state.stats.maxSingleBank = Math.max(state.stats.maxSingleBank || 0, amount);
    }
    if (BOB.ChainState) {
      try { BOB.ChainState.resetChain(chain); } catch (err) { chain.level = 0; chain.hold = []; chain.totalHoldValue = 0; }
    } else {
      chain.level = 0;
      chain.hold = [];
      chain.totalHoldValue = 0;
    }
    if (state.solArc) state.solArc.recordedFirstBank = true;
    if (BOB.Events) {
      try {
        BOB.Events.emit('bank', { amount: amount, beaconId: ship.dockedBeaconId || null, sol: (state.clock && state.clock.sol) || 1 });
      } catch (err) { /* event is best-effort */ }
    }
    return amount;
  }

  BOB.register('Banking', {
    bankHold: bankHold
  });
})(window.BOB);
