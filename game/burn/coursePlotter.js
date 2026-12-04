// coursePlotter.js — the course line: where the ship is going, drawn.
// When a route is selected, the chart draws the course: a gold dashed
// line from the ship to the destination, with a pulsing marker on the
// target. The course is state, not UI: it lives on state.course, so the
// render and the chart read the same line. Clearing it is one call, and
// jumping clears it automatically.
(function registerCoursePlotter(BOB) {
  function plotCourse(state, route) {
    if (!state || !route) return null;
    var dest = null;
    var systems = state.systems || [];
    for (var i = 0; i < systems.length; i++) {
      if (systems[i].id === route.destSystemId) dest = systems[i];
    }
    if (!dest) return null;
    state.course = {
      active: true,
      x: dest.mapX,
      y: dest.mapY,
      pulse: 0,
      destSystemId: dest.id,
      destName: dest.name,
      routeId: route.id,
      band: route.band
    };
    return state.course;
  }

  function clearCourse(state) {
    if (!state) return;
    state.course = { active: false, x: 0, y: 0, pulse: 0 };
  }

  function update(state, dt) {
    var course = state.course || {};
    if (!course.active) return course;
    course.pulse = (course.pulse || 0) + (typeof dt === 'number' ? dt : 0.016) * 2;
    return course;
  }

  BOB.register('CoursePlotter', {
    plotCourse: plotCourse,
    clearCourse: clearCourse,
    update: update
  });
})(window.BOB);
