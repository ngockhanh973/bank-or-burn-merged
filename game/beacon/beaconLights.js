(function (BOB) {
  'use strict';

  function update(state, dt) {
    for (var i = 0; i < state.beacons.length; i++) {
      var b = state.beacons[i];
      if (b.status === 'swallowed') continue;
      b.beamAngle = BOB.Math2D.wrapAngle(b.beamAngle + dt * (0.55 + (i % 3) * 0.14));
      b.pulsePhase += dt * 2.2;
    }
  }

  function getBeaconIntensity(beacon) {
    if (!beacon || beacon.status === 'swallowed') return 0;
    var base = beacon.status === 'threatened' ? 0.72 : 1.0;
    return base * (0.86 + 0.14 * Math.sin(beacon.pulsePhase));
  }

  BOB.register('BeaconLights', {
    update: update,
    getBeaconIntensity: getBeaconIntensity
  });
})(window.BOB);
