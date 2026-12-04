(function (BOB) {
  'use strict';

  var keysDown = Object.create(null);
  var keysPressed = Object.create(null);
  var pointer = {
    x: 640,
    y: 360,
    clicked: false,
    down: false,
    worldX: 0,
    worldY: 0
  };
  var hotRegions = [];
  var canvasRef = null;
  var bound = false;

  function normalizeCode(e) {
    if (e.code) return e.code;
    var k = (e.key || '').toLowerCase();
    if (k === ' ') return 'Space';
    if (k.length === 1 && k >= 'a' && k <= 'z') return 'Key' + k.toUpperCase();
    if (k.length === 1 && k >= '0' && k <= '9') return 'Digit' + k;
    return e.key || '';
  }

  function onKeyDown(e) {
    var code = normalizeCode(e);
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Tab'
    ) {
      if (e.preventDefault) e.preventDefault();
    }
    if (!keysDown[code]) {
      keysPressed[code] = true;
    }
    keysDown[code] = true;
    if (BOB.AudioEngine) BOB.AudioEngine.unlock();
  }

  function onKeyUp(e) {
    var code = normalizeCode(e);
    keysDown[code] = false;
  }

  function mapClientToLogical(clientX, clientY) {
    if (!canvasRef) return { x: 640, y: 360 };
    var rect = canvasRef.getBoundingClientRect();
    var sx = BOB.CONST.VIEW_W / (rect.width || BOB.CONST.VIEW_W);
    var sy = BOB.CONST.VIEW_H / (rect.height || BOB.CONST.VIEW_H);
    return {
      x: (clientX - rect.left) * sx,
      y: (clientY - rect.top) * sy
    };
  }

  function onPointerMove(e) {
    var p = mapClientToLogical(e.clientX, e.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
  }

  function onPointerDown(e) {
    var p = mapClientToLogical(e.clientX, e.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    pointer.clicked = true;
    if (BOB.AudioEngine) BOB.AudioEngine.unlock();
  }

  function onPointerUp() {
    pointer.down = false;
  }

  function onBlur() {
    keysDown = Object.create(null);
    keysPressed = Object.create(null);
    pointer.down = false;
  }

  function bind(canvas) {
    canvasRef = canvas;
    if (bound) return;
    bound = true;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mouseup', onPointerUp);
  }

  function isDown(code) {
    return !!keysDown[code];
  }

  function wasPressed(code) {
    return !!keysPressed[code];
  }

  function clearRegions() {
    hotRegions.length = 0;
  }

  function registerRegion(id, rect, onClick, meta) {
    hotRegions.push({
      id: id,
      rect: rect,
      onClick: onClick,
      meta: meta || null
    });
  }

  function hitTestRegions(px, py) {
    for (var i = hotRegions.length - 1; i >= 0; i--) {
      if (BOB.Math2D.pointInRect(px, py, hotRegions[i].rect)) {
        return hotRegions[i];
      }
    }
    return null;
  }

  function consumeClick() {
    if (!pointer.clicked) return false;
    var hit = hitTestRegions(pointer.x, pointer.y);
    if (hit && hit.onClick) {
      pointer.clicked = false;
      hit.onClick(hit.meta);
      return true;
    }
    return false;
  }

  function endFrame() {
    keysPressed = Object.create(null);
    pointer.clicked = false;
  }

  BOB.register('Input', {
    bind: bind,
    isDown: isDown,
    wasPressed: wasPressed,
    pointer: pointer,
    clearRegions: clearRegions,
    registerRegion: registerRegion,
    hitTestRegions: hitTestRegions,
    consumeClick: consumeClick,
    endFrame: endFrame
  });
})(window.BOB);
