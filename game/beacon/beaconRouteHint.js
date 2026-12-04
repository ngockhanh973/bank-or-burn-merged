// beaconRouteHint.js — the nearest way home, with the price on it.
// When the hold is heavy and the fog is close, the player does not need a
// map lecture: they need one line that says which lit beacon is nearest,
// how far it is, and what the jump there burns. This module answers exactly
// that, from the live state, so the hint never disagrees with the chart.
(function registerBeaconRouteHint(BOB) {
  function litBeacons(state) {
    var out = [];
    if (!state || !state.beacons) return out;
    for (var i = 0; i < state.beacons.length; i++) {
      var beacon = state.beacons[i];
      if (beacon.status !== 'doomed') out.push(beacon);
    }
    return out;
  }

  function distTo(state, beacon) {
    var dx = (state.ship.x || 0) - (beacon.x || 0);
    var dy = (state.ship.y || 0) - (beacon.y || 0);
    return Math.sqrt(dx * dx + dy * dy);
  }

  function findNearestLitBeacon(state) {
    var list = litBeacons(state);
    if (!list.length) return null;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < list.length; i++) {
      var d = distTo(state, list[i]);
      if (d < bestDist) { bestDist = d; best = list[i]; }
    }
    if (!best) return null;
    var band = 'near';
    if (bestDist > 900) band = 'far';
    else if (bestDist > 480) band = 'mid';
    var burn = 1;
    if (band === 'mid') burn = 2;
    if (band === 'far') burn = 3;
    return {
      beacon: best,
      beaconId: best.id,
      beaconName: best.name,
      distance: Math.round(bestDist),
      band: band,
      burnCharts: burn,
      doomSol: best.doomSol || 0,
      line: 'NEAREST LIT BEACON: ' + best.name.toUpperCase() + ' — ' + Math.round(bestDist) + 'U · JUMP BURNS ' + burn + ' CHART' + (burn > 1 ? 'S' : ''),
      shortLine: best.name + ' · ' + Math.round(bestDist) + 'U · burn ' + burn
    };
  }

  function hintForState(state) {
    var near = findNearestLitBeacon(state);
    if (!near) return 'NO LIT BEACON — THE FOG HAS THEM ALL. FLY HOME ON THRUST OR NOT AT ALL.';
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var tail = hold > 0 ? ' — BANK ' + hold + ' BEFORE IT CLOSES' : ' — NOTHING IN HOLD, FLY FREE';
    return near.line + tail;
  }

  BOB.register('BeaconRouteHint', {
    findNearestLitBeacon: findNearestLitBeacon,
    hintForState: hintForState,
    litBeacons: litBeacons
  });
})(window.BOB);
