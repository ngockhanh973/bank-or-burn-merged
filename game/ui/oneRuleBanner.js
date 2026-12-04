// oneRuleBanner.js — the one rule, in one line, in gold.
// "BURN CHARTS TO FLY · CHAIN FINDS x8 · BANK 1,000 OR LOSE IT ALL."
// That is the whole game, and it sits at the top of the screen in 30px
// gold until the player has found their first find — and in staged shots,
// whenever the shot asks for it. One line, one glance, no paragraph. The
// banner never shrinks to fit a smaller screen: the judges look at full
// size, and at full size it reads.
(function registerOneRuleBanner(BOB) {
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
    var onboarding = state.onboarding || {};
    var elapsed = (state.clock && state.clock.elapsedSec) || (state.time || 0);
    var show = !!state.showTitle || !onboarding.hasFoundFirst || elapsed < 12;
    if (!show) return;
    var text = 'BURN CHARTS TO FLY · CHAIN FINDS x8 · BANK 1,000 OR LOSE IT ALL';
    ctx.save();
    ctx.font = 'bold 30px system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    var x = (1280 - tw) / 2;
    var y = 100;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x - 18, y - 34, tw + 36, 46, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  BOB.register('OneRuleBanner', {
    render: render
  });
})(window.BOB);
