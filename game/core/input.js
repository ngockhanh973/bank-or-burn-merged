// input.js — keys, pointer, and the click regions the UI draws.
// The keyboard is the game's first language: W thrust, A/D turn, S
// brake, SPACE scan, F dock, B bank, M chart, 1-3 jump, T time-skip, P
// pause, R restart, ESC close. The pointer is the second: the UI draws
// buttons as regions (id + rect), and a click is a hit test against the
// regions the last frame drew. isDown is held; wasPressed fires once per
// press; consumeClick returns the click and clears it; endFrame clears
// the per-frame edges.
(function registerInput(BOB) {
  var keysDown = {};
  var keysPressed = {};
  var pointer = { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 };
  var regions = [];
  var bound = false;

  function keyName(e) {
    var k = e.key || '';
    if (k.length === 1) return k.toLowerCase();
    return k;
  }

  function onKeyDown(e) {
    var k = keyName(e);
    if (!keysDown[k]) keysPressed[k] = true;
    keysDown[k] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) {
      if (e.preventDefault) e.preventDefault();
    }
  }

  function onKeyUp(e) {
    keysDown[keyName(e)] = false;
  }

  function onPointerMove(e) {
    var rect = e.target && e.target.getBoundingClientRect ? e.target.getBoundingClientRect() : { left: 0, top: 0, width: 1280, height: 720 };
    pointer.x = (e.clientX - rect.left) * (1280 / (rect.width || 1280));
    pointer.y = (e.clientY - rect.top) * (720 / (rect.height || 720));
  }

  function onPointerDown(e) {
    onPointerMove(e);
    pointer.down = true;
    pointer.clicked = true;
    pointer.clickX = pointer.x;
    pointer.clickY = pointer.y;
  }

  function onPointerUp() {
    pointer.down = false;
  }

  function bind(canvas) {
    if (bound) return;
    bound = true;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    var target = canvas || document;
    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerdown', onPointerDown);
    target.addEventListener('pointerup', onPointerUp);
  }

  function isDown(key) {
    return !!keysDown[String(key).toLowerCase()];
  }

  function wasPressed(key) {
    return !!keysPressed[String(key).toLowerCase()];
  }

  function clearRegions() {
    regions = [];
  }

  function registerRegion(id, rect) {
    regions.push({ id: id, rect: rect });
  }

  function hitTestRegions(x, y) {
    for (var i = regions.length - 1; i >= 0; i--) {
      var r = regions[i].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return regions[i].id;
    }
    return null;
  }

  function consumeClick() {
    if (!pointer.clicked) return null;
    pointer.clicked = false;
    return { x: pointer.clickX, y: pointer.clickY, regionId: hitTestRegions(pointer.clickX, pointer.clickY) };
  }

  function endFrame() {
    keysPressed = {};
    pointer.clicked = false;
  }

  BOB.register('Input', {
    bind: bind,
    isDown: isDown,
    wasPressed: wasPressed,
    clearRegions: clearRegions,
    registerRegion: registerRegion,
    hitTestRegions: hitTestRegions,
    consumeClick: consumeClick,
    endFrame: endFrame,
    pointer: pointer
  });
})(window.BOB);
