// thrustPhysics.js — the ship, moving: turn, thrust, drag, stop.
// The flight model is one page: turn rate 3.1 rad/s, thrust accel 270,
// max speed 295, drag 0.986 (0.92 braking), and the world is a disc of
// radius 1,180 — fly past the rim and the fog pushes you back. Thrust
// burns oil through the tank; T doubles the thrust (and the burn) —
// speed costs oil, and the fog does not wait. Docked, the ship does not
// move at all: a docked ship is a parked ship.
(function registerThrustPhysics(BOB) {
  function applyThrust(state, dt) {
    var ship = state.ship || {};
    var C = BOB.Constants || {};
    var Input = BOB.Input;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    if (ship.docked) {
      ship.vx = 0;
      ship.vy = 0;
      ship.speed = 0;
      ship.thrusting = false;
      return ship;
    }
    var turn = 0;
    if (Input) {
      if (Input.isDown('a') || Input.isDown('arrowleft')) turn -= 1;
      if (Input.isDown('d') || Input.isDown('arrowright')) turn += 1;
    }
    ship.angle = (ship.angle || 0) + turn * (C.SHIP_TURN_RATE || 3.1) * step;
    var thrusting = false;
    if (Input) thrusting = Input.isDown('w') || Input.isDown('arrowup');
    var braking = false;
    if (Input) braking = Input.isDown('s') || Input.isDown('arrowdown');
    ship.thrusting = thrusting;
    ship.braking = braking;
    var timeSkip = Input ? Input.isDown('t') : false;
    var mult = timeSkip ? 2 : 1;
    var oil = state.oil || {};
    if (thrusting && (oil.current || 0) > 0) {
      var accel = (C.SHIP_THRUST_ACCEL || 270) * mult;
      ship.vx = (ship.vx || 0) + Math.cos(ship.angle) * accel * step;
      ship.vy = (ship.vy || 0) + Math.sin(ship.angle) * accel * step;
      ship.thrustPower = Math.min(1, (ship.thrustPower || 0) + step * 4);
      if (BOB.OilTank) {
        BOB.OilTank.consumeOil(state, (C.OIL_BURN_PER_SEC || 1) * mult, step);
      } else {
        oil.current = Math.max(0, (oil.current || 0) - step * mult);
      }
      if (state.stats) state.stats.oilSpent = (state.stats.oilSpent || 0) + step * mult;
    } else {
      ship.thrustPower = Math.max(0, (ship.thrustPower || 0) - step * 3);
    }
    var drag = braking ? (C.SHIP_BRAKE_DRAG || 0.92) : (C.SHIP_DRAG || 0.986);
    var dragF = Math.pow(drag, step * 60);
    ship.vx = (ship.vx || 0) * dragF;
    ship.vy = (ship.vy || 0) * dragF;
    var speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
    var maxSpeed = (C.SHIP_MAX_SPEED || 295) * (thrusting ? mult : 1);
    if (speed > maxSpeed) {
      ship.vx *= maxSpeed / speed;
      ship.vy *= maxSpeed / speed;
      speed = maxSpeed;
    }
    ship.speed = speed;
    ship.x = (ship.x || 0) + ship.vx * step;
    ship.y = (ship.y || 0) + ship.vy * step;
    var radius = C.WORLD_RADIUS || 1180;
    var d = Math.sqrt(ship.x * ship.x + ship.y * ship.y);
    if (d > radius) {
      ship.x *= radius / d;
      ship.y *= radius / d;
      ship.vx *= -0.3;
      ship.vy *= -0.3;
    }
    return ship;
  }

  BOB.register('ThrustPhysics', {
    applyThrust: applyThrust
  });
})(window.BOB);
