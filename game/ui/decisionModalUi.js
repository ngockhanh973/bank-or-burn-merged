// decisionModalUi.js — the decision, as a modal, with both prices.
// The full dilemma, opened from the chart: two cards, side by side, each
// with its number and its consequence. BANK NOW: +{hold}, safe, the run
// continues with the hold in the bank. PUSH ON: +{next} on the next find,
// the chain grows to x{level+1}, but a strand loses all {hold} — and the
// fog took the last runner at x7. The modal does not recommend. It
// prices. The player decides.
(function registerDecisionModalUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state) {
    state = getState(state);
    if (!state || !state.decisionOpen) return;
    var chain = state.chain || {};
    var hold = chain.totalHoldValue || 0;
    var level = chain.level || 0;
    var next = chain.nextFindValue || 0;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 10, 0.72)';
    ctx.fillRect(0, 0, 1280, 720);
    var w = 760;
    var h = 300;
    var x = (1280 - w) / 2;
    var y = (720 - h) / 2;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.96)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#F5B942';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BANK IT, OR PUSH IT? — CHAIN x' + level, 640, y + 44);
    ctx.textAlign = 'left';
    var cardW = (w - 48 - 16) / 2;
    var cardH = 150;
    var cy = y + 64;
    ctx.fillStyle = 'rgba(127, 224, 138, 0.14)';
    ctx.beginPath();
    ctx.roundRect(x + 24, cy, cardW, cardH, 10);
    ctx.fill();
    ctx.strokeStyle = '#7FE08A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#7FE08A';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('BANK NOW  +' + hold, x + 40, cy + 34);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('The hold is yours. The run goes on,', x + 40, cy + 62);
    ctx.fillText('the fog gets nothing.', x + 40, cy + 84);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.65)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('PRESS B — BANK AT THE NEAREST LIT BEACON', x + 40, cy + 118);
    ctx.fillStyle = 'rgba(255, 123, 84, 0.14)';
    ctx.beginPath();
    ctx.roundRect(x + 24 + cardW + 16, cy, cardW, cardH, 10);
    ctx.fill();
    ctx.strokeStyle = '#FF7B54';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FF7B54';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('PUSH ON  +' + next, x + 40 + cardW + 16, cy + 34);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Next find pays +' + next + ', chain to x' + Math.min(8, level + 1) + '.', x + 40 + cardW + 16, cy + 62);
    ctx.fillText('A strand loses all ' + hold + '.', x + 40 + cardW + 16, cy + 84);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.65)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('THE FOG TOOK THE LAST RUNNER AT x7', x + 40 + cardW + 16, cy + 118);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESC TO CLOSE — THE FOG DOES NOT WAIT WHILE YOU DECIDE', 640, y + h - 18);
    ctx.restore();
  }

  BOB.register('DecisionModalUi', {
    render: render
  });
})(window.BOB);
