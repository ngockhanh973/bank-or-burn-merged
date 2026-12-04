// beaconEntity.js — a beacon, in the world: its lamp, its berth, its light.
// A beacon is three things: a lamp (the light the fog has not taken),
// a berth (the dock ring, 138 units), and a name in a dark pill. This
// module answers the world's questions about a beacon: where is it,
// is it lit, how far is the ship, and what does its light look like
// from here. The drawing lives in beaconRender; the facts live here.
(function registerBeaconEntity(BOB) {
  function describe(state, beacon) {
    if (!beacon) return null;
    var ship = state.ship || {};
    var dx = (ship.x || 0) - (beacon.x || 0);
    var dy = (ship.y || 0) - (beacon.y || 0);
    var dist = Math.sqrt(dx * dx + dy * dy);
    var status = beacon.status || 'lit';
    return {
      id: beacon.id,
      name: beacon.name,
      systemId: beacon.systemId,
      status: status,
      isHome: !!beacon.isHome,
      doomSol: beacon.doomSol || 0,
      distance: Math.round(dist),
      inDockRange: dist <= 138,
      bankedHere: beacon.bankedHere || 0,
      dockedCount: beacon.dockedCount || 0,
      line: beacon.name.toUpperCase() + ' — ' + status.toUpperCase() + (beacon.doomSol ? ' · DOOM SOL ' + beacon.doomSol : ' · NEVER DOOMED') + ' · ' + Math.round(dist) + 'U'
    };
  }

  function nearestLit(state) {
    var ship = state.ship || {};
    var best = null;
    var bestD = Infinity;
    for (var i = 0; i < (state.beacons || []).length; i++) {
      var beacon = state.beacons[i];
      if (beacon.status === 'doomed') continue;
      var dx = (ship.x || 0) - (beacon.x || 0);
      var dy = (ship.y || 0) - (beacon.y || 0);
      var d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = beacon; }
    }
    return best;
  }

  BOB.register('BeaconEntity', {
    describe: describe,
    nearestLit: nearestLit
  });
})(window.BOB);
