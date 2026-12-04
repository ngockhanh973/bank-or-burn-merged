// camera.js — the camera: it follows the ship, and it flinches.
// The camera sits on the ship with a soft spring (no snap, no lag you
// can feel), a fixed 1280x720 view with a slight downward pan so the
// ship is not dead centre, and a shake that fires on strands and big
// finds. worldToScreen / screenToWorld are the two conversions every
// render module shares — one place, one math, no drift between layers.
(function registerCamera(BOB) {
  function createCamera() {
    return {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      zoom: 1,
      targetZoom: 1,
      shakeMag: 0,
      shakeTime: 0,
      shakeX: 0,
      shakeY: 0,
      panOffsetY: 36
    };
  }

  function triggerShake(camera, magnitude, duration) {
    if (!camera) return;
    camera.shakeMag = Math.max(camera.shakeMag || 0, magnitude || 6);
    camera.shakeTime = Math.max(camera.shakeTime || 0, duration || 0.35);
  }

  function updateCamera(camera, state, dt) {
    if (!camera || !state) return camera;
    var ship = state.ship || {};
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    // Center convention: camera.x/y is the world point at screen
    // center (worldToScreen adds 640/360, screenToWorld subtracts
    // them). The ship sits 36px above center so the flight ahead
    // reads below it.
    var tx = (ship.x || 0);
    var ty = (ship.y || 0) + (camera.panOffsetY || 36);
    camera.targetX = tx;
    camera.targetY = ty;
    var k = Math.min(1, step * 4.5);
    camera.x += (camera.targetX - camera.x) * k;
    camera.y += (camera.targetY - camera.y) * k;
    camera.zoom += ((camera.targetZoom || 1) - camera.zoom) * Math.min(1, step * 3);
    if (camera.shakeTime > 0) {
      camera.shakeTime -= step;
      var mag = camera.shakeMag || 0;
      camera.shakeX = (Math.random() * 2 - 1) * mag;
      camera.shakeY = (Math.random() * 2 - 1) * mag;
      camera.shakeMag *= 0.88;
      if (camera.shakeTime <= 0) {
        camera.shakeX = 0;
        camera.shakeY = 0;
        camera.shakeMag = 0;
      }
    }
    return camera;
  }

  function worldToScreen(state, world) {
    var camera = (state && state.camera) || {};
    var zoom = camera.zoom || 1;
    return {
      x: (world.x - (camera.x || 0) + (camera.shakeX || 0)) * zoom + 640,
      y: (world.y - (camera.y || 0) + (camera.shakeY || 0)) * zoom + 360
    };
  }

  function screenToWorld(state, screen) {
    var camera = (state && state.camera) || {};
    var zoom = camera.zoom || 1;
    return {
      x: (screen.x - 640) / zoom + (camera.x || 0) - (camera.shakeX || 0),
      y: (screen.y - 360) / zoom + (camera.y || 0) - (camera.shakeY || 0)
    };
  }

  BOB.register('Camera', {
    createCamera: createCamera,
    triggerShake: triggerShake,
    updateCamera: updateCamera,
    worldToScreen: worldToScreen,
    screenToWorld: screenToWorld
  });
})(window.BOB);
