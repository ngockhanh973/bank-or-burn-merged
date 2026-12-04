// docking.js — docking: the only safe ground in the shoal.
// Docking is proximity plus a key: within 138 units of a lit beacon,
// F docks — the ship parks, the velocity zeroes, the refit bay opens,
// and banking and oil become possible. A doomed beacon cannot be
// docked: its lamp is out, and the fog owns the berth. Undocking puts
// the ship back in the fog with a small push clear of the post.
(function registerDocking(BOB) {
  function isWithinDockRange(state) {
    var ship = state.ship || {};
    var nearest = ship.nearBeacon || null;
    if (!nearest) {
      updateProximity(state);
      nearest = ship.nearBeacon || null;
    }
    if (!nearest) return false;
    // beaconDist is 0 when the ship sits exactly on the beacon — and
    // 0 is falsy, so (dist || Infinity) reads as Infinity and refuses
    // the dock. An explicit number check is the only correct test.
    var d = typeof ship.beaconDist === 'number' ? ship.beaconDist : Infinity;
    return d <= 138;
  }

  function updateProximity(state) {
    var ship = state.ship || {};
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
    ship.nearBeacon = nearest;
    ship.beaconDist = nearestD;
    return nearest;
  }

  function tryDock(state) {
    var ship = state.ship || {};
    if (ship.docked) return { ok: false, reason: 'already docked' };
    updateProximity(state);
    var beacon = ship.nearBeacon || null;
    if (!beacon) return { ok: false, reason: 'no beacon in range' };
    var dist = typeof ship.beaconDist === 'number' ? ship.beaconDist : Infinity;
    if (dist > 138) return { ok: false, reason: 'beacon ' + Math.round(dist) + 'U away — dock range is 138U' };
    if (beacon.status === 'doomed') return { ok: false, reason: beacon.name + ' is doomed — its lamp is out' };
    ship.docked = true;
    ship.dockedBeaconId = beacon.id;
    ship.vx = 0;
    ship.vy = 0;
    ship.speed = 0;
    beacon.dockedCount = (beacon.dockedCount || 0) + 1;
    if (state.stats) state.stats.docks = (state.stats.docks || 0) + 1;
    if (state.telemetry) {
      state.telemetry.docks = (state.telemetry.docks || 0) + 1;
      state.telemetry.lastBeaconName = beacon.name;
      state.telemetry.lastBeaconSol = (state.clock && state.clock.sol) || 1;
    }
    return { ok: true, beaconId: beacon.id, beaconName: beacon.name };
  }

  function undock(state) {
    var ship = state.ship || {};
    if (!ship.docked) return { ok: false, reason: 'not docked' };
    ship.docked = false;
    ship.dockedBeaconId = null;
    ship.vx = Math.cos(ship.angle || 0) * 40;
    ship.vy = Math.sin(ship.angle || 0) * 40;
    return { ok: true };
  }

  BOB.register('Docking', {
    isWithinDockRange: isWithinDockRange,
    updateProximity: updateProximity,
    tryDock: tryDock,
    undock: undock
  });
})(window.BOB);
