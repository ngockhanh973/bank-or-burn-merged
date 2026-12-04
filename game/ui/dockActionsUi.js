// dockActionsUi.js — the dock action bar: what you can do at a beacon.
// When the ship is docked at a lit beacon, two buttons sit bottom
// center, where the thumb already is: BANK takes the whole hold home
// safe (the number on the button is the hold, live), and BUY OIL trades
// 25 spendable for 40 oil. Both are clicks and keys (B and O) — the
// buttons are the same actions, drawn where a mouse can reach them.
// The bar only exists while docked; in flight there is nothing to buy
// and nothing to bank, so there is nothing to show.
(function registerDockActionsUi(BOB) {
  var BAR = { x: 440, y: 636, w: 400, h: 56 };

  function render(ctx, state) {
    if (!ctx || !state) return;
    var ship = state.ship || {};
    if (!ship.docked) return;
    var chain = state.chain || {};
    var hold = chain.totalHoldValue || 0;
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var spendable = totals ? (totals.spendable || 0) : (state.banked || 0);
    var oil = state.oil || {};
    var oilFull = (oil.current || 0) >= (oil.max || 100);
    var canBank = hold > 0;
    var canBuy = spendable >= 25 && !oilFull;
    var bw = (BAR.w - 24) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.85)';
    ctx.beginPath();
    ctx.roundRect(BAR.x, BAR.y, BAR.w, BAR.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // BANK [B] — the hold, safe.
    ctx.fillStyle = canBank ? 'rgba(127, 224, 138, 0.20)' : 'rgba(242, 232, 213, 0.06)';
    ctx.beginPath();
    ctx.roundRect(BAR.x + 8, BAR.y + 8, bw, BAR.h - 16, 8);
    ctx.fill();
    ctx.strokeStyle = canBank ? '#7FE08A' : 'rgba(242, 232, 213, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = canBank ? '#7FE08A' : 'rgba(242, 232, 213, 0.45)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(canBank ? 'BANK +' + hold + '  [B]' : 'HOLD EMPTY  [B]', BAR.x + 20, BAR.y + 34);
    // BUY OIL — 25 spendable for 40 oil.
    ctx.fillStyle = canBuy ? 'rgba(245, 185, 66, 0.20)' : 'rgba(242, 232, 213, 0.06)';
    ctx.beginPath();
    ctx.roundRect(BAR.x + 16 + bw, BAR.y + 8, bw, BAR.h - 16, 8);
    ctx.fill();
    ctx.strokeStyle = canBuy ? '#F5B942' : 'rgba(242, 232, 213, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = canBuy ? '#F5B942' : 'rgba(242, 232, 213, 0.45)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(oilFull ? 'TANK FULL' : 'BUY OIL 25 -> +40', BAR.x + 28 + bw, BAR.y + 34);
    if (BOB.Input && typeof BOB.Input.registerRegion === 'function') {
      try {
        BOB.Input.registerRegion('bank', BAR.x + 8, BAR.y + 8, bw, BAR.h - 16);
        BOB.Input.registerRegion('buy-oil', BAR.x + 16 + bw, BAR.y + 8, bw, BAR.h - 16);
      } catch (e) { /* regions are best-effort */ }
    }
    ctx.restore();
  }

  BOB.register('DockActionsUi', {
    render: render,
    BAR: BAR
  });
})(window.BOB);
