// lanternLight.js — the ship's lantern: the second warm pool in the scene.
// The ship carries a lamp, and the lamp is the game's light source: a
// warm gold pool that falls on the ship and the water beneath it, a cone
// ahead of the nose, and a rim of light on the hull's edge. The nebula is
// deep blue; the lantern is warm gold. That tension — dark space, warm
// light — is the whole look of the game, and this module is where it
// lives. The light also pulses with the chain: a bigger chain burns
// brighter, because the lamp knows what it is carrying.
(function registerLanternLight(BOB) {
  function intensityFor(state) {
    var level = (state.chain && state.chain.level) || 0;
    var base = 0.75;
    var chainBoost = Math.min(0.25, level * 0.03);
    var flicker = 0.04 * Math.sin((state.time || 0) * 2.3);
    return Math.max(0.4, Math.min(1.15, base + chainBoost + flicker));
  }

  function drawLanternLight(ctx, state, sx, sy) {
    var intensity = intensityFor(state);
    var ship = state.ship || {};
    var angle = ship.angle || 0;
    var radius = 190 * intensity;
    ctx.save();
    var pool = ctx.createRadialGradient(sx, sy, 8, sx, sy, radius);
    pool.addColorStop(0, 'rgba(255, 214, 120, ' + (0.34 * intensity).toFixed(3) + ')');
    pool.addColorStop(0.45, 'rgba(245, 185, 66, ' + (0.16 * intensity).toFixed(3) + ')');
    pool.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
    var coneLen = 150 * intensity;
    var coneWidth = 0.42;
    ctx.globalAlpha = 0.20 * intensity;
    ctx.fillStyle = '#FFD678';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.arc(sx, sy, coneLen, angle - coneWidth, angle + coneWidth);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function rimColor(state) {
    var level = (state.chain && state.chain.level) || 0;
    if (level >= 6) return '#FFE49E';
    return '#F5B942';
  }

  BOB.register('LanternLight', {
    drawLanternLight: drawLanternLight,
    intensityFor: intensityFor,
    rimColor: rimColor
  });
})(window.BOB);
