// worldRender.js — the worlds, in place.
// The current system is a world you fly around, not a dot on a map: its
// disc fills the lower half of the screen, banded and cratered per its
// archetype, painted once into the texture cache and blitted every frame.
// The other systems are distant lights on the dark — small discs with
// their own colours, dimmed by fog tier, so the chart reads as a place
// with depth, not a list. Positions come from the camera: world to
// screen, every frame.
(function registerWorldRender(BOB) {
  function render(ctx, state) {
    var cam = state.camera || {};
    var systems = state.systems || [];
    var currentId = state.currentSystemId || 'sys-01';
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    for (var i = 0; i < systems.length; i++) {
      var sys = systems[i];
      if (sys.id === currentId) continue;
      var p = toScreen(sys.mapX, sys.mapY);
      if (p.x < -80 || p.x > 1360 || p.y < -80 || p.y > 800) continue;
      var r = 14 + (sys.radius || 140) * 0.03;
      var dim = 1 - (sys.currentFogTier - 1) * 0.12;
      ctx.save();
      ctx.globalAlpha = Math.max(0.35, dim);
      ctx.fillStyle = sys.primaryColor || '#4EA8A2';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.max(0.5, dim);
      ctx.strokeStyle = sys.accentColor || '#F2E8D5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, Math.PI * 0.9, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    }
    var current = null;
    for (var j = 0; j < systems.length; j++) {
      if (systems[j].id === currentId) current = systems[j];
    }
    if (!current) return;
    var cp = toScreen(current.mapX, current.mapY);
    // The disc is a backdrop, not the subject: radius x1.0, so the ship
    // flies in clear dark space with the world behind it, instead of
    // the disc swallowing the frame (x1.6 filled the right half gold).
    var cr = Math.max(150, (current.radius || 150) * 1.0);
    BOB.WorldTextureCache.drawCached(ctx, current, cp.x, cp.y, cr);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = current.accentColor || '#F2E8D5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cp.x, cp.y, cr + 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  BOB.register('WorldRender', {
    render: render
  });
})(window.BOB);
