(function (BOB) {
  'use strict';

  function createRunBeacons(systems) {
    var defs = BOB.BeaconData.listBeacons();
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      out.push({
        id: d.id,
        name: d.name,
        systemId: d.systemId,
        doomSol: d.doomSol,
        isHome: d.isHome,
        style: d.style,
        color: d.color,
        x: d.localX,
        y: d.localY,
        lore: d.lore,
        status: 'lit', // 'lit' | 'threatened' | 'swallowed'
        beamAngle: i * 1.1,
        pulsePhase: i * 0.8,
        dockedCount: 0,
        bankedHere: 0
      });
    }
    return out;
  }

  function getBeaconById(state, id) {
    for (var i = 0; i < state.beacons.length; i++) {
      if (state.beacons[i].id === id) return state.beacons[i];
    }
    return null;
  }

  function getLocalBeaconForSystem(state, sys) {
    if (!sys || !sys.beaconId) return null;
    return getBeaconById(state, sys.beaconId);
  }

  function countSurviving(state) {
    var n = 0;
    for (var i = 0; i < state.beacons.length; i++) {
      if (state.beacons[i].status !== 'swallowed') n += 1;
    }
    return n;
  }

  BOB.register('BeaconState', {
    createRunBeacons: createRunBeacons,
    getBeaconById: getBeaconById,
    getLocalBeaconForSystem: getLocalBeaconForSystem,
    countSurviving: countSurviving
  });
})(window.BOB);
