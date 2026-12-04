(function (BOB) {
  'use strict';

  var canvas = null;
  var ctx = null;
  var dpr = 1;

  function init(canvasId) {
    canvas = document.getElementById(canvasId || 'game-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = canvasId || 'game-canvas';
      document.body.appendChild(canvas);
    }
    dpr = 1; // Keep exact 1280x720 pixel buffer for crisp 1:1 1280x720 screenshots & 60fps
    canvas.width = BOB.CONST.VIEW_W * dpr;
    canvas.height = BOB.CONST.VIEW_H * dpr;
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return canvas;
  }

  function getContext() {
    return ctx;
  }

  function getCanvas() {
    return canvas;
  }

  BOB.register('CanvasManager', {
    init: init,
    getContext: getContext,
    getCanvas: getCanvas
  });
})(window.BOB);
