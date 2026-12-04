// beaconLights.js — how brightly each beacon burns, and why.
// A beacon's light is not decoration: it is the second warm pool in the
// scene (the ship's lantern is the first), and its pulse tells the player
// at a glance whether the lamp is safe, threatened, or already doomed. A
// beacon one sol from its doom flickers; a doomed beacon is dark; the home
// beacon burns steady because the run depends on it.
(function registerBeaconLights(BOB) {
  function pulseFor(beacon, timeSec) {
    var base = 0.72 + 0.28 * Math.sin(timeSec * 1.6 + (beacon.pulsePhase || 0));
    if (beacon.status === 'doomed') return 0.12;
    if (beacon.status === 'threatened') return 0.35 + 0.4 * Math.abs(Math.sin(timeSec * 5.1 + (beacon.pulsePhase || 0)));
    return base;
  }

  function update(state, dt) {
    if (!state || !state.beacons) return;
    var timeSec = state.time || 0;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    for (var i = 0; i < state.beacons.length; i++) {
      var beacon = state.beacons[i];
      beacon.beamAngle = (beacon.beamAngle || 0) + step * 0.25;
      beacon.glow = pulseFor(beacon, timeSec);
      beacon.lit = beacon.status !== 'doomed';
    }
  }

  function getBeaconIntensity(beacon) {
    if (!beacon) return 0;
    if (beacon.status === 'doomed') return 0.12;
    if (beacon.status === 'threatened') return 0.55;
    if (typeof beacon.glow === 'number') return beacon.glow;
    return 0.85;
  }

  function statusWord(beacon, sol) {
    if (!beacon) return 'DARK';
    if (beacon.doomSol && sol >= beacon.doomSol) return 'DOOMED';
    if (beacon.doomSol && sol >= beacon.doomSol - 1) return 'THREATENED';
    return 'LIT';
  }

  BOB.register('BeaconLights', {
    update: update,
    getBeaconIntensity: getBeaconIntensity,
    statusWord: statusWord,
    pulseFor: pulseFor
  });
})(window.BOB);
