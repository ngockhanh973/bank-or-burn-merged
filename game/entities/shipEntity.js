(function (BOB) {
  'use strict';

  function createShip(x, y) {
    return {
      name: BOB.META.shipName,
      x: x || 0,
      y: y || 0,
      vx: 0,
      vy: 0,
      speed: 0,
      angle: -0.12,
      thrusting: false,
      braking: false,
      thrustPower: 0,
      docked: false,
      dockedBeaconId: null,
      nearBeacon: false,
      beaconDist: 9999,
      hullLength: 158 // bold 15-18% hero presence on 1280x720
    };
  }

  BOB.register('ShipEntity', {
    createShip: createShip
  });
})(window.BOB);
