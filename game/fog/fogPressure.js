// fogPressure.js — the pressure: how closed-in the run is, 0 to 1.
// Pressure is the run's squeeze, in one number: the wall fraction, the
// sols left, the beacons already doomed, the oil in the tank. At 0 the
// shoal is open water; at 1 the Long Dark is on top of you. The risk
// meter reads it, the forecast prints it, and the debrief quotes it —
// because "the fog was at 0.8 when I stranded" explains a run better
// than any paragraph.
(function registerFogPressure(BOB) {
  function pressure(state) {
    var wall = (state.fogWall && state.fogWall.wallScreenFraction) || 0.12;
    var wallPart = Math.max(0, Math.min(1, (wall - 0.12) / 0.44));
    var sol = (state.clock && state.clock.sol) || 1;
    var solPart = (sol - 1) / 5;
    var beacons = state.beacons || [];
    var doomed = 0;
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].status === 'doomed') doomed++;
    }
    var doomPart = beacons.length ? doomed / beacons.length : 0;
    var oil = state.oil || {};
    var oilPart = 1 - Math.max(0, Math.min(1, (oil.current || 0) / (oil.max || 100)));
    var value = Math.max(0, Math.min(1, wallPart * 0.35 + solPart * 0.3 + doomPart * 0.2 + oilPart * 0.15));
    return {
      value: Math.round(value * 100) / 100,
      wallPart: Math.round(wallPart * 100) / 100,
      solPart: Math.round(solPart * 100) / 100,
      doomPart: Math.round(doomPart * 100) / 100,
      oilPart: Math.round(oilPart * 100) / 100,
      label: value < 0.3 ? 'OPEN WATER' : value < 0.55 ? 'CLOSING IN' : value < 0.8 ? 'PRESSURE RISING' : 'THE DARK IS HERE',
      line: 'FOG PRESSURE ' + Math.round(value * 100) + '% — ' + (value < 0.3 ? 'OPEN WATER' : value < 0.55 ? 'CLOSING IN' : value < 0.8 ? 'PRESSURE RISING' : 'THE DARK IS HERE')
    };
  }

  BOB.register('FogPressure', {
    pressure: pressure
  });
})(window.BOB);
