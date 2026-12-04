// topBar.js — the top bar: four numbers that decide the run.
// BANKED, HOLD, OIL, CHAIN — each in its own colour-coded pill, number
// big and bold (22px) because these are the numbers the eye checks every
// few seconds. BANKED is gold (the goal), HOLD is cream (the gamble),
// OIL is seafoam when full, coral when low (the constraint), CHAIN is
// gold until x6, then coral (the risk). The bar reads left to right in
// the order a player thinks: what I have, what I risk, what I burn, how
// deep I am.
(function registerTopBar(BOB) {
  function getState(ctx, state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state, rect) {
    state = getState(ctx, state);
    if (!state) return;
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var banked = totals ? totals.bankedTotal : (state.banked || 0);
    var spendable = totals ? totals.spendable : banked;
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var level = (state.chain && state.chain.level) || 0;
    var oil = state.oil || {};
    var oilNow = oil.current || 0;
    var oilMax = oil.max || 100;
    var x = 16;
    var y = 8;
    var h = 54;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
    ctx.beginPath();
    ctx.roundRect(x, y, 560, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    function stat(sx, label, value, color, sub) {
      ctx.fillStyle = 'rgba(242, 232, 213, 0.65)';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(label, sx, y + 18);
      ctx.fillStyle = color;
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText(String(value), sx, y + 44);
      if (sub) {
        ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.fillText(sub, sx + ctx.measureText(String(value)).width + 8, y + 44);
      }
    }
    stat(x + 14, 'BANKED', banked, '#F5B942', '/ 1,000');
    stat(x + 150, 'HOLD', hold, '#F2E8D5', 'x' + level);
    var oilColor = oilNow <= 10 ? '#E4572E' : oilNow <= 22 ? '#FFB347' : '#7FE08A';
    stat(x + 268, 'OIL', oilNow, oilColor, '/ ' + oilMax);
    var chainColor = level >= 6 ? '#E4572E' : level >= 4 ? '#FFB347' : '#F5B942';
    stat(x + 386, 'CHAIN', 'x' + level, chainColor, 'MAX x8');
    if (spendable !== banked) {
      ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('SPENDABLE ' + spendable, x + 486, y + 44);
    }
    ctx.restore();
  }

  BOB.register('TopBar', {
    render: render
  });
})(window.BOB);
