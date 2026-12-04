// chainRender.js — the chain, drawn as links you can count.
// Each link is a small gold ring trailing behind the ship, one per chain
// level, stamped with the find that made it. The links drift and sway
// with the ship's wake, and they glow hotter as the chain grows — at x6
// and above they burn bright enough to see the risk from across the
// screen. A chain you can count is a gamble you can feel.
(function registerChainRender(BOB) {
  function render(ctx, state) {
    var trail = state.chainTrail || {};
    var nodes = trail.nodes || [];
    var level = (state.chain && state.chain.level) || 0;
    var cam = state.camera || {};
    var time = state.time || 0;
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    if (!level || !nodes.length) return;
    ctx.save();
    for (var i = level - 1; i >= 0; i--) {
      var node = nodes[i];
      if (!node) continue;
      var p = toScreen(node.x || 0, node.y || 0);
      var glow = node.glow || 0.6;
      var r = 9 + i * 0.8;
      ctx.globalAlpha = Math.max(0.25, Math.min(1, glow + 0.25));
      ctx.strokeStyle = i >= 5 ? '#FF7B54' : '#F5B942';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(8, 20, 28, 0.7)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      if (i > 0) {
        var prev = nodes[i - 1];
        if (prev) {
          var pp = toScreen(prev.x || 0, prev.y || 0);
          ctx.globalAlpha = 0.4;
          ctx.strokeStyle = '#F5B942';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pp.x, pp.y);
          ctx.stroke();
        }
      }
    }
    var ship = state.ship || {};
    var sp = toScreen(ship.x || 0, ship.y || 0);
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var label = 'CHAIN x' + level + ' · HOLD ' + hold;
    ctx.globalAlpha = 1;
    ctx.font = 'bold 16px system-ui, sans-serif';
    var tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
    ctx.beginPath();
    ctx.roundRect(sp.x - tw / 2 - 10, sp.y - 78, tw + 20, 26, 7);
    ctx.fill();
    ctx.fillStyle = level >= 6 ? '#FF7B54' : '#F5B942';
    ctx.fillText(label, sp.x - tw / 2, sp.y - 60);
    ctx.restore();
  }

  BOB.register('ChainRender', {
    render: render
  });
})(window.BOB);
