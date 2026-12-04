// math2d.js — small vector math, no dependencies.
// Distance, angle, clamping, lerp, and a point-in-rect test — the five
// operations the ship, the camera, the scan and the click handling all
// share. Nothing here allocates per call in the hot path except where a
// fresh point is honestly needed.
(function registerMath2d(BOB) {
  function dist(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function dist2(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return dx * dx + dy * dy;
  }

  function angleTo(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function angleLerp(a, b, t) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  function inRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function len(x, y) {
    return Math.sqrt(x * x + y * y);
  }

  BOB.register('Math2d', {
    dist: dist,
    dist2: dist2,
    angleTo: angleTo,
    clamp: clamp,
    lerp: lerp,
    angleLerp: angleLerp,
    inRect: inRect,
    len: len
  });
})(window.BOB);
