(function (BOB) {
  'use strict';

  function createCamera() {
    return {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      zoom: 1.0,
      targetZoom: 1.0,
      shakeMag: 0,
      shakeTime: 0,
      shakeX: 0,
      shakeY: 0,
      panOffsetY: 36 // keeps ship in lower-mid golden ratio below top HUD & gas giant limb
    };
  }

  function triggerShake(cam, magnitude, duration) {
    cam.shakeMag = Math.max(cam.shakeMag, magnitude || 8);
    cam.shakeTime = Math.max(cam.shakeTime, duration || 0.32);
  }

  function updateCamera(cam, ship, dt) {
    var lookAheadX = ship.vx * 0.24;
    var lookAheadY = ship.vy * 0.20;
    cam.targetX = ship.x + lookAheadX;
    cam.targetY = ship.y + lookAheadY - cam.panOffsetY;

    var smooth = 1 - Math.exp(-5.4 * dt);
    cam.x = BOB.Math2D.lerp(cam.x, cam.targetX, smooth);
    cam.y = BOB.Math2D.lerp(cam.y, cam.targetY, smooth);
    cam.zoom = BOB.Math2D.lerp(cam.zoom, cam.targetZoom, 1 - Math.exp(-4.0 * dt));

    if (cam.shakeTime > 0) {
      cam.shakeTime = Math.max(0, cam.shakeTime - dt);
      var decay = cam.shakeTime > 0 ? cam.shakeMag * (cam.shakeTime / 0.4) : 0;
      cam.shakeX = (Math.random() * 2 - 1) * decay;
      cam.shakeY = (Math.random() * 2 - 1) * decay;
      if (cam.shakeTime <= 0) {
        cam.shakeMag = 0;
        cam.shakeX = 0;
        cam.shakeY = 0;
      }
    } else {
      cam.shakeX = 0;
      cam.shakeY = 0;
    }
  }

  function worldToScreen(cam, wx, wy) {
    var cx = BOB.CONST.VIEW_W * 0.5;
    var cy = BOB.CONST.VIEW_H * 0.5;
    return {
      x: cx + (wx - cam.x) * cam.zoom + cam.shakeX,
      y: cy + (wy - cam.y) * cam.zoom + cam.shakeY
    };
  }

  function screenToWorld(cam, sx, sy) {
    var cx = BOB.CONST.VIEW_W * 0.5;
    var cy = BOB.CONST.VIEW_H * 0.5;
    return {
      x: cam.x + (sx - cx) / cam.zoom,
      y: cam.y + (sy - cy) / cam.zoom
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
