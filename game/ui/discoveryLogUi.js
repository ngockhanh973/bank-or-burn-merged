// discoveryLogUi.js — the discovery log: what you found, and when.
// The last five discoveries, newest first, in a dark card on the left:
// the site name, the value, the chain it made. The log is the run's
// memory — it proves the finds were real, because each line carries its
// number. It reads at full size; at small sizes it is texture, and that
// is fine.
(function registerDiscoveryLogUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state, rect) {
    state = getState(state);
    if (!state) return;
    var r = rect || { x: 16, y: 96, w: 300, h: 180 };
    var log = state.discoveryLog || {};
    var entries = log.entries || [];
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.94)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('DISCOVERY LOG', r.x + 12, r.y + 22);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText((state.stats ? state.stats.findsCount || 0 : 0) + ' FINDS THIS RUN', r.x + 12, r.y + 38);
    var shown = entries.slice(-5).reverse();
    ctx.font = '13px system-ui, sans-serif';
    for (var i = 0; i < shown.length; i++) {
      var e = shown[i];
      var y = r.y + 60 + i * 24;
      ctx.fillStyle = '#F2E8D5';
      var text = (e.name || e.siteName || 'FIND') + ' +' + (e.value || 0);
      if (e.chainLevel) text += ' · x' + e.chainLevel;
      ctx.fillText(text, r.x + 12, y);
      if (e.fogTier) {
        ctx.fillStyle = 'rgba(245, 185, 66, 0.8)';
        ctx.fillText('T' + e.fogTier, r.x + r.w - 34, y);
      }
    }
    if (!shown.length) {
      ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
      ctx.fillText('Nothing found yet — SCAN (SPACE).', r.x + 12, r.y + 60);
    }
    ctx.restore();
  }

  BOB.register('DiscoveryLogUi', {
    render: render
  });
})(window.BOB);
