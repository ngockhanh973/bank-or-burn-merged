// decisionBanner.js — the decision, at the bottom of the screen, when it matters.
// When the chain reaches x4, the gamble is real enough to deserve a
// banner: BANK NOW +{hold} against PUSH ON +{next}, with the strand
// loss printed on the same line. It sits at the bottom centre, out of
// the scene's way, in two colours — green for the safe choice, coral for
// the gamble. It disappears below x4, because a chain of three is not a
// decision yet.
(function registerDecisionBanner(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state) {
    state = getState(state);
    if (!state) return;
    var chain = state.chain || {};
    var level = chain.level || 0;
    if (level < 4) return;
    if (state.mode !== 'play') return;
    if (state.ship && state.ship.docked) return;
    var hold = chain.totalHoldValue || 0;
    var next = chain.nextFindValue || 0;
    var text = 'CHAIN x' + level + ' — BANK NOW +' + hold + ' SAFE  ·  PUSH ON +' + next + ' — STRAND LOSES ' + hold;
    ctx.save();
    ctx.font = 'bold 16px system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    var x = (1280 - tw) / 2;
    var y = 720 - 104;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - 14, y - 22, tw + 28, 34, 8);
    ctx.fill();
    ctx.strokeStyle = level >= 6 ? '#E4572E' : '#F5B942';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = level >= 6 ? '#FF7B54' : '#F5B942';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  BOB.register('DecisionBanner', {
    render: render
  });
})(window.BOB);
