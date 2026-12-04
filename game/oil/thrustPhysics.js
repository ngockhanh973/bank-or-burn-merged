(function (BOB) {
  'use strict';

  function updateShip(state, dt) {
    var ship = state.ship;
    var input = BOB.Input;
    var oil = state.oil;

    var turnLeft = input.isDown('KeyA') || input.isDown('ArrowLeft');
    var turnRight = input.isDown('KeyD') || input.isDown('ArrowRight');
    var wantThrust = input.isDown('KeyW') || input.isDown('ArrowUp');
    var wantBrake = input.isDown('KeyS') || input.isDown('ArrowDown');

    // Manual steering cancels autopilot course
    if (turnLeft || turnRight || wantThrust || wantBrake) {
      state.course.active = false;
    }

    if (turnLeft) {
      ship.angle -= BOB.CONST.SHIP_TURN_RATE * dt;
    }
    if (turnRight) {
      ship.angle += BOB.CONST.SHIP_TURN_RATE * dt;
    }

    // Gentle steer toward plotted click waypoint if active
    if (state.course.active) {
      var targetAngle = BOB.Math2D.angleTo(ship.x, ship.y, state.course.x, state.course.y);
      ship.angle = BOB.Math2D.lerpAngle(ship.angle, targetAngle, 1 - Math.exp(-5.2 * dt));
      if (!oil.empty) {
        wantThrust = true;
      }
      BOB.CoursePlotter.updateCourse(state.course, ship, dt);
    }

    ship.angle = BOB.Math2D.wrapAngle(ship.angle);
    ship.braking = wantBrake;
    ship.thrusting = false;

    if (wantThrust && !oil.empty) {
      var burnMult = BOB.RefitEffects.getOilBurnMultiplier(state.refits);
      var oilBurned = BOB.CONST.OIL_BURN_PER_SEC * burnMult * dt;
      BOB.OilTank.consumeOil(oil, oilBurned, state.stats);

      var accel = BOB.CONST.SHIP_THRUST_ACCEL;
      ship.vx += Math.cos(ship.angle) * accel * dt;
      ship.vy += Math.sin(ship.angle) * accel * dt;
      ship.thrusting = true;
      ship.thrustPower = BOB.Math2D.lerp(ship.thrustPower, 1.0, 1 - Math.exp(-12 * dt));
      BOB.OilParticles.emitThrust(state.oilParticles, ship, oil.lowWarn);
    } else {
      ship.thrustPower = BOB.Math2D.lerp(ship.thrustPower, 0.0, 1 - Math.exp(-8 * dt));
      if (wantThrust && oil.empty && Math.random() < 0.28) {
        BOB.OilParticles.emitDrySputter(state.oilParticles, ship);
      }
    }

    // Brake costs 0 oil
    var drag = wantBrake ? Math.pow(BOB.CONST.SHIP_BRAKE_DRAG, dt * 60) : Math.pow(BOB.CONST.SHIP_DRAG, dt * 60);
    ship.vx *= drag;
    ship.vy *= drag;

    var speed = BOB.Math2D.len(ship.vx, ship.vy);
    if (speed > BOB.CONST.SHIP_MAX_SPEED) {
      var scale = BOB.CONST.SHIP_MAX_SPEED / speed;
      ship.vx *= scale;
      ship.vy *= scale;
    }

    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;

    // Soft system boundary keeping ship inside navigable orbital basin
    var r = BOB.CONST.WORLD_RADIUS;
    var dOrigin = BOB.Math2D.len(ship.x, ship.y);
    if (dOrigin > r) {
      var nx = ship.x / dOrigin;
      var ny = ship.y / dOrigin;
      ship.x = nx * r;
      ship.y = ny * r;
      ship.vx -= nx * 42 * dt;
      ship.vy -= ny * 42 * dt;
    }

    ship.speed = BOB.Math2D.len(ship.vx, ship.vy);
  }

  BOB.register('ThrustPhysics', {
    updateShip: updateShip
  });
})(window.BOB);
