// rivalBank.js — the rival's bank: the hold becomes the total, once.
// A rival banks the way you do: the hold's value moves into the banked
// total, the chain resets, and the ledger records it — per sol, so the
// debrief can print the rival's six sols next to yours, same
// arithmetic, same honesty. A rival banks when the hold reaches their
// threshold, or on sol 6 no matter what: the last sol is bank-or-lose
// for everyone in the shoal.
(function registerRivalBank(BOB) {
  function bankRival(state, rival, sol) {
    var amount = rival.hold || 0;
    if (amount <= 0) {
      rival.perSol[sol - 1] = 0;
      if (BOB.RivalLedger) {
        try { BOB.RivalLedger.recordBank(state, rival, sol); } catch (err) { /* ledger is best-effort */ }
      }
      return 0;
    }
    rival.banked = (rival.banked || 0) + amount;
    rival.banks = (rival.banks || 0) + 1;
    rival.perSol[sol - 1] = amount;
    rival.hold = 0;
    rival.chain = 0;
    if (BOB.RivalLedger) {
      try { BOB.RivalLedger.recordBank(state, rival, sol); } catch (err) { /* ledger is best-effort */ }
    }
    return amount;
  }

  BOB.register('RivalBank', {
    bankRival: bankRival
  });
})(window.BOB);
