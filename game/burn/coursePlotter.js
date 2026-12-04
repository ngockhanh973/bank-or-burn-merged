(function (BOB) {
  'use strict';

  function createCourse() {
    return {
      active: false,
      x: 0,
      y: 0,
      pulse: 0
    };
  }

  function setWaypoint(course, wx, wy) {
    course.active = true;
    course.x = wx;
    course.y = wy;
    course.pulse = 1.0;
  }

  function updateCourse(course, ship, dt) {
    if (!course.active) return;
    course.pulse = Math.max(0, course.pulse - dt * 0.9);
    var d = BOB.Math2D.dist(ship.x, ship.y, course.x, course.y);
    if (d < 46) {
      course.active = false;
    }
  }

  function estimateOilToWaypoint(course, ship, refits) {
    if (!course.active) return 0;
    var d = BOB.Math2D.dist(ship.x, ship.y, course.x, course.y);
    var sec = d / 190;
    var mult = BOB.RefitEffects ? BOB.RefitEffects.getOilBurnMultiplier(refits) : 1.0;
    return Math.max(1, Math.round(sec * BOB.CONST.OIL_BURN_PER_SEC * mult));
  }

  BOB.register('CoursePlotter', {
    createCourse: createCourse,
    setWaypoint: setWaypoint,
    updateCourse: updateCourse,
    estimateOilToWaypoint: estimateOilToWaypoint
  });
})(window.BOB);
