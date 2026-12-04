// beaconServices.js — what a beacon sells: bank, oil, refits, forecast.
// A lit beacon is the game's shop, bank and notice board in one: bank
// the hold (B), buy 40 oil for 25 banked (O), buy refits from the bay,
// and read the forecast. A threatened beacon still serves — hurry. A
// doomed beacon serves nothing. The services list is what the dock
// screen renders, so the prices on the screen are these prices.
(function registerBeaconServices(BOB) {
  function services(state, beacon) {
    var b = beacon || null;
    if (state && state.ship && state.ship.dockedBeaconId) {
      b = BOB.BeaconState ? BOB.BeaconState.getBeaconById(state, state.ship.dockedBeaconId) : b;
    }
    if (!b) return { available: false, reason: 'NOT DOCKED', items: [] };
    if (b.status === 'doomed') return { available: false, reason: b.name.toUpperCase() + ' IS DOOMED — ITS LAMP IS OUT', items: [] };
    var totals = (state && state.runLedger && state.runLedger.totals) || null;
    var spendable = totals ? totals.spendable : (state ? state.banked || 0 : 0);
    var hold = (state && state.chain && state.chain.totalHoldValue) || 0;
    return {
      available: true,
      beaconId: b.id,
      beaconName: b.name,
      threatened: b.status === 'threatened',
      doomSol: b.doomSol || 0,
      items: [
        { id: 'bank', name: 'BANK THE HOLD', price: 0, desc: 'Bank ' + hold + ' charts — safe, forever. (B)', action: 'bank' },
        { id: 'oil', name: 'BUY OIL +40', price: 25, desc: '40 oil for 25 banked. You can spend ' + spendable + '. (O)', action: 'buy-oil', affordable: spendable >= 25 },
        { id: 'refit', name: 'REFIT BAY', price: 0, desc: '12 refits — engine, tank, scanner, hull. 60 / 150 / 300.', action: 'refit' },
        { id: 'forecast', name: 'FORECAST', price: 0, desc: 'What the fog does next — free, and worth reading. (M)', action: 'forecast' }
      ]
    };
  }

  BOB.register('BeaconServices', {
    services: services
  });
})(window.BOB);
