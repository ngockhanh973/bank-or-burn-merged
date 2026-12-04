// beaconState.js — the six beacons, as a run state.
// The factory: from the beacon data and the systems, build the six
// live beacons with their positions, their doom sols, and their status
// — lit, threatened, doomed. The home beacon never dies; the rest die
// on schedule, and the doom module is the one that kills them. Count
// surviving is the number the forecast prints.
(function registerBeaconState(BOB) {
  function createRunBeacons(systemsOrState) {
    var systems = null;
    if (Array.isArray(systemsOrState)) systems = systemsOrState;
    else if (systemsOrState && systemsOrState.systems) systems = systemsOrState.systems;
    if (!systems) systems = BOB.SystemsCatalog.createRunSystems();
    var defs = BOB.BeaconData.listBeacons();
    var bySystem = {};
    for (var i = 0; i < systems.length; i++) bySystem[systems[i].id] = systems[i];
    return defs.map(function (def, index) {
      var sys = bySystem[def.systemId] || systems[0];
      return {
        id: def.id,
        name: def.name,
        systemId: def.systemId,
        doomSol: def.doomSol,
        isHome: def.isHome,
        style: def.style,
        color: def.color,
        x: sys.mapX + 180,
        y: sys.mapY + 60,
        lore: def.lore,
        status: 'lit',
        beamAngle: index * 1.1,
        pulsePhase: index * 0.9,
        dockedCount: 0,
        bankedHere: 0,
        glow: 0.85,
        lit: true
      };
    });
  }

  function getBeaconById(state, id) {
    var beacons = (state && state.beacons) || [];
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].id === id) return beacons[i];
    }
    return beacons[0] || null;
  }

  function getLocalBeaconForSystem(state, systemId) {
    var beacons = (state && state.beacons) || [];
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].systemId === systemId) return beacons[i];
    }
    return null;
  }

  function countSurviving(state) {
    var beacons = (state && state.beacons) || [];
    var n = 0;
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].status !== 'doomed') n++;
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
