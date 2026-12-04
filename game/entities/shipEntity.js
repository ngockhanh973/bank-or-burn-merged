// shipEntity.js — the ship: LV "PALE LANTERN", and what it is.
// The ship is a lantern-ship: a long hull, a tapered nose, a lantern
// housing at the stern that throws the warm light the whole game is
// named for. This module is the ship's record — name, hull length,
// collide radius, thrust power — the data the render module draws from
// and the physics module moves. The greebling lives in shipRender; the
// ship lives here.
(function registerShipEntity(BOB) {
  function describe(state) {
    var ship = state.ship || {};
    return {
      name: ship.name || 'LV "PALE LANTERN"',
      hullLength: ship.hullLength || 158,
      collideRadius: 42,
      x: ship.x || 0,
      y: ship.y || 0,
      speed: Math.round(ship.speed || 0),
      angle: ship.angle || 0,
      thrusting: !!ship.thrusting,
      docked: !!ship.docked,
      thrustPower: ship.thrustPower || 0,
      line: (ship.name || 'LV "PALE LANTERN"') + ' — ' + Math.round(ship.speed || 0) + 'U/S' + (ship.docked ? ' · DOCKED' : ' · FLYING')
    };
  }

  function refitSummary(state) {
    var refits = state.refits || {};
    var installed = refits.installedIds || [];
    return {
      count: installed.length,
      tiers: refits.tiers || { engine: 0, tank: 0, scanner: 0, hull: 0 },
      line: installed.length + '/12 REFITS — ENGINE T' + ((refits.tiers && refits.tiers.engine) || 0) + ' · TANK T' + ((refits.tiers && refits.tiers.tank) || 0) + ' · SCANNER T' + ((refits.tiers && refits.tiers.scanner) || 0) + ' · HULL T' + ((refits.tiers && refits.tiers.hull) || 0)
    };
  }

  BOB.register('ShipEntity', {
    describe: describe,
    refitSummary: refitSummary
  });
})(window.BOB);
