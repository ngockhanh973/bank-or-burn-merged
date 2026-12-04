// scanPingRender.js — the scan ping: a ring that finds things.
// SPACE sends a ping: a gold ring that expands from the ship to the scan
// radius, and every site it touches lights up — revealed, named, ready
// to fly to. The ring fades as it grows; the revealed sites stay lit.
// The ping is the game's verb for looking, and it looks like a lantern
// sweeping dark water.
(function registerScanPingRender(BOB) {
  function render(ctx, state) {
    var ping = state.scanPing || {};
    if (!ping.active) return;
    var cam = state.camera || {};
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    var origin = toScreen(ping.originX || 0, ping.originY || 0);
    var radius = ping.radius || 0;
    var maxRadius = ping.maxRadius || 520;
    var alpha = typeof ping.alpha === 'number' ? ping.alpha : 0.7;
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, alpha);
    ctx.strokeStyle = '#F5B942';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0.03, alpha * 0.4);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, radius * 0.6, 0, Math.PI * 2);
    ctx.stroke();
    var highlighted = ping.highlightedSiteIds || [];
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#7FE08A';
    ctx.lineWidth = 2;
    var sites = state.sites || [];
    for (var i = 0; i < highlighted.length; i++) {
      for (var j = 0; j < sites.length; j++) {
        if (sites[j].id === highlighted[i]) {
          var p = toScreen(sites[j].x || 0, sites[j].y || 0);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 18 + 3 * Math.sin((state.time || 0) * 4), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  BOB.register('ScanPingRender', {
    render: render
  });
})(window.BOB);
