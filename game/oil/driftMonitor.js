// driftMonitor.js — drifting: what happens when the oil runs out.
// With no oil the ship does not stop — it drifts, on whatever velocity
// it had, slowing by drag alone. The monitor watches the drift: how
// fast, in what direction, how long until the nearest lit beacon at
// this speed, and whether the emergency trickle (2 oil/s after 5 dry
// seconds) has started. A drifting ship is not a dead ship — it is a
// ship with a countdown, and the monitor prints the countdown.
(function registerDriftMonitor(BOB) {
  function monitor(state, dt) {
    var ship = state.ship || {};
    var oil = state.oil || {};
    var speed = Math.sqrt((ship.vx || 0) * (ship.vx || 0) + (ship.vy || 0) * (ship.vy || 0));
    var dry = (oil.current || 0) <= 0;
    var tel = state.oilTelemetry || {};
    var nearest = null;
    var nearestD = Infinity;
    for (var i = 0; i < (state.beacons || []).length; i++) {
      var beacon = state.beacons[i];
      if (beacon.status === 'doomed') continue;
      var dx = (ship.x || 0) - (beacon.x || 0);
      var dy = (ship.y || 0) - (beacon.y || 0);
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < nearestD) { nearestD = d; nearest = beacon; }
    }
    var secondsToBeacon = speed > 1 ? Math.round(nearestD / speed) : null;
    return {
      drifting: dry && !ship.docked,
      speed: Math.round(speed),
      dryTimerSec: Math.round((tel.dryTimer || 0) * 10) / 10,
      trickleOn: (tel.dryTimer || 0) > 5,
      nearestBeacon: nearest ? nearest.name : null,
      nearestBeaconDist: Math.round(nearestD),
      secondsToBeacon: secondsToBeacon,
      line: dry
        ? 'DRIFTING — ' + Math.round(speed) + 'U/S · ' + (nearest ? nearest.name.toUpperCase() + ' ' + Math.round(nearestD) + 'U AWAY' : 'NO LIT BEACON') + ((tel.dryTimer || 0) > 5 ? ' · EMERGENCY TRICKLE +2/S' : ' · TRICKLE IN ' + Math.max(0, Math.round(5 - (tel.dryTimer || 0))) + 'S')
        : 'UNDER POWER — ' + Math.round(speed) + 'U/S'
    };
  }

  BOB.register('DriftMonitor', {
    monitor: monitor
  });
})(window.BOB);
