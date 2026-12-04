// worldTextureCache.js — paint each world once, reuse it every frame.
// A world disc is bands, craters, rings and a lit rim: expensive to paint
// sixty times a second, cheap to paint once onto an offscreen canvas and
// blit. The cache keys by archetype + system id + radius bucket, and it
// caps at 24 entries — one per system — so it can never grow past the
// chart it serves. Invalidate when the fog tier changes the world's light.
(function registerWorldTextureCache(BOB) {
  var CACHE = {};
  var ORDER = [];
  var MAX_ENTRIES = 24;

  function keyFor(system, radius) {
    var bucket = Math.round(radius / 8) * 8;
    return system.id + '|' + (system.archetype || 'ocean') + '|' + bucket + '|t' + (system.currentFogTier || system.baseFogTier || 1);
  }

  function getTexture(system, radius) {
    var key = keyFor(system, radius);
    if (CACHE[key]) return CACHE[key];
    var size = Math.max(4, Math.ceil(radius * 2) + 8);
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var cx = size / 2;
    var cy = size / 2;
    BOB.WorldArchetypes.drawWorldDisc(ctx, system, cx, cy, radius, (system.seedOffset || 0) * 0.7);
    CACHE[key] = canvas;
    ORDER.push(key);
    while (ORDER.length > MAX_ENTRIES) {
      var old = ORDER.shift();
      delete CACHE[old];
    }
    return canvas;
  }

  function drawCached(ctx, system, x, y, radius) {
    var tex = getTexture(system, radius);
    var size = tex.width;
    ctx.drawImage(tex, x - size / 2, y - size / 2);
  }

  function invalidateCaches() {
    CACHE = {};
    ORDER = [];
  }

  function invalidateSystem(systemId) {
    for (var i = ORDER.length - 1; i >= 0; i--) {
      if (ORDER[i].indexOf(systemId + '|') === 0) {
        delete CACHE[ORDER[i]];
        ORDER.splice(i, 1);
      }
    }
  }

  BOB.register('WorldTextureCache', {
    getTexture: getTexture,
    drawCached: drawCached,
    invalidateCaches: invalidateCaches,
    invalidateSystem: invalidateSystem
  });
})(window.BOB);
