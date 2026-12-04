// canvasManager.js — the canvas, owned in one place.
// One canvas, 1280x720, device-pixel-ratio aware. init takes a canvas
// element or an element id; every render module draws through the context
// this module hands out, so there is exactly one place where the size,
// the scale and the clear colour live.
(function registerCanvasManager(BOB) {
  var canvas = null;
  var ctx = null;
  var VIEW_W = 1280;
  var VIEW_H = 720;

  function init(target) {
    var el = target;
    if (typeof target === 'string') el = document.getElementById(target);
    if (!el) el = document.querySelector('canvas');
    if (!el) return null;
    canvas = el;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = VIEW_W * dpr;
    canvas.height = VIEW_H * dpr;
    canvas.style.width = VIEW_W + 'px';
    canvas.style.height = VIEW_H + 'px';
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function getContext() {
    return ctx;
  }

  function getCanvas() {
    return canvas;
  }

  function clear() {
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  BOB.register('CanvasManager', {
    init: init,
    getContext: getContext,
    getCanvas: getCanvas,
    clear: clear,
    VIEW_W: VIEW_W,
    VIEW_H: VIEW_H
  });
})(window.BOB);
