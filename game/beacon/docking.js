(function (BOB) {
  'use strict';

  function isWithinDockRange(state) {
    var b = state.localBeacon;
    if (!b || b.status === 'swallowed') return false;
    var d = BOB.Math2D.dist(state.ship.x, state.ship.y, b.x, b.y);
    return d <= BOB.CONST.BEACON_DOCK_RADIUS;
  }

  function updateProximity(state) {
    var b = state.localBeacon;
    if (!b || b.status === 'swallowed') {
      state.ship.nearBeacon = false;
      state.ship.beaconDist = 9999;
      return;
    }
    var d = BOB.Math2D.dist(state.ship.x, state.ship.y, b.x, b.y);
    state.ship.beaconDist = d;
    state.ship.nearBeacon = d <= BOB.CONST.BEACON_DOCK_RADIUS;
  }

  function tryDock(state) {
    var b = state.localBeacon;
    if (!b || b.status === 'swallowed') {
      return { ok: false, reason: 'NO LIT BEACON IN SYSTEM' };
    }
    var d = BOB.Math2D.dist(state.ship.x, state.ship.y, b.x, b.y);
    if (d > BOB.CONST.BEACON_DOCK_RADIUS + 18) {
      return { ok: false, reason: 'FLY CLOSER TO ' + b.name.toUpperCase() };
    }

    state.ship.docked = true;
    state.ship.dockedBeaconId = b.id;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.ship.thrusting = false;
    state.ship.thrustPower = 0;
    b.dockedCount += 1;

    BOB.TelemetryRecorder.recordBeaconDock(state.telemetry, {
      sol: state.clock.sol,
      beaconName: b.name,
      oil: Math.round(state.oil.current),
      holdValue: state.chain.totalHoldValue
    });

    // Auto-bank on dock or open docked station decision view?
    // Design: "Dock at a beacon (F): bank all + buy oil + buy refit + read the forecast."
    // If hold > 0, let's bank immediately when pressing F at beacon AND open the docked station screen
    // (or let player also click BANK NOW from Shot 2 decision screen when viewing star chart/station).
    var bankResult = null;
    if (state.chain.totalHoldValue > 0) {
      bankResult = BOB.Banking.bankHold(state);
    }

    if (state.mode !== 'debrief') {
      BOB.GameState.setMode(state, 'docked');
    }
    return { ok: true, beacon: b, bankResult: bankResult };
  }

  function undock(state) {
    if (!state.ship.docked && state.mode !== 'docked') return false;
    state.ship.docked = false;
    state.ship.dockedBeaconId = null;
    BOB.GameState.setMode(state, 'play');
    return true;
  }

  BOB.register('Docking', {
    isWithinDockRange: isWithinDockRange,
    updateProximity: updateProximity,
    tryDock: tryDock,
    undock: undock
  });
})(window.BOB);
