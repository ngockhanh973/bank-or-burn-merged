// refitShopUi.js — the refit bay, at a lit beacon.
// Twelve refits, four lines, three tiers: engine, tank, scanner, hull.
// Each card shows its price, its effect in plain words, and whether it
// is owned, next, or locked behind the tier below. The top
// recommendation — from the run's own telemetry — is flagged in gold
// with its reason. Buying is a button press; the ledger records the
// spend, and the ship changes shape to show it.
(function registerRefitShopUi(BOB) {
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
    var r = rect || { x: 664, y: 84, w: 592, h: 520 };
    var catalog = BOB.RefitCatalog.listAll();
    var installed = (state.refits && state.refits.installedIds) || [];
    var owned = {};
    installed.forEach(function (id) { owned[id] = true; });
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var spendable = totals ? totals.spendable : (state.banked || 0);
    var top = BOB.RefitRecommendations ? BOB.RefitRecommendations.topRecommendation(state) : null;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.92)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('REFIT BAY — DOCKED', r.x + 14, r.y + 26);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.75)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('SPENDABLE ' + spendable + ' · ' + installed.length + '/12 INSTALLED', r.x + 14, r.y + 46);
    if (top) {
      ctx.fillStyle = 'rgba(245, 185, 66, 0.12)';
      ctx.beginPath();
      ctx.roundRect(r.x + 14, r.y + 56, r.w - 28, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('BEST: ' + top.lineText, r.x + 24, r.y + 76);
    }
    var lines = ['engine', 'tank', 'scanner', 'hull'];
    var y = r.y + 98;
    for (var l = 0; l < lines.length; l++) {
      var line = lines[l];
      ctx.fillStyle = '#F2E8D5';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(BOB.RefitCatalog.LINE_LABELS[line].toUpperCase(), r.x + 14, y + 12);
      var lineRefits = BOB.RefitCatalog.listByLine(line);
      for (var t = 0; t < lineRefits.length; t++) {
        var refit = lineRefits[t];
        var cx = r.x + 14 + t * 188;
        var cy = y + 20;
        var isOwned = !!owned[refit.id];
        var prevOwned = refit.tier === 1 || !!owned[refit.line + '-' + (refit.tier - 1)];
        var afford = spendable >= refit.price;
        var canBuy = !isOwned && prevOwned && afford;
        ctx.fillStyle = isOwned ? 'rgba(127, 224, 138, 0.14)' : canBuy ? 'rgba(245, 185, 66, 0.10)' : 'rgba(242, 232, 213, 0.05)';
        ctx.beginPath();
        ctx.roundRect(cx, cy, 180, 74, 8);
        ctx.fill();
        ctx.strokeStyle = isOwned ? '#7FE08A' : canBuy ? '#F5B942' : 'rgba(242, 232, 213, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = isOwned ? '#7FE08A' : '#F2E8D5';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText(refit.name.toUpperCase() + ' T' + refit.tier, cx + 8, cy + 18);
        ctx.fillStyle = 'rgba(242, 232, 213, 0.75)';
        ctx.font = '12px system-ui, sans-serif';
        var desc = refit.desc.length > 34 ? refit.desc.slice(0, 33) + '…' : refit.desc;
        ctx.fillText(desc, cx + 8, cy + 36);
        ctx.fillStyle = isOwned ? '#7FE08A' : afford ? '#F5B942' : '#E4572E';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillText(isOwned ? 'INSTALLED ✓' : refit.price + ' CHARTS', cx + 8, cy + 58);
        if (!isOwned && !prevOwned) {
          ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
          ctx.font = '11px system-ui, sans-serif';
          ctx.fillText('NEEDS T' + (refit.tier - 1) + ' FIRST', cx + 96, cy + 58);
        }
      }
      y += 104;
    }
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('CLICK A CARD TO BUY · B TO BANK THE HOLD · F TO UNDOCK', r.x + 14, r.y + r.h - 14);
    ctx.restore();
  }

  BOB.register('RefitShopUi', {
    render: render
  });
})(window.BOB);
