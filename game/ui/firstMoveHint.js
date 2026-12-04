// firstMoveHint.js — the first five seconds, as one arrow and one line.
// Onboarding is five seconds long: the game points at the nearest site
// and says what to do — SCAN, fly to the glint, take the find. The hint
// leaves once the player has found their first find, scanned once, or
// jumped once. It never lectures; it points.
(function registerFirstMoveHint(BOB) {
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
    if (onboarding.hasFoundFirst && onboarding.hasScanned && onboarding.hasJumped) return;
    if (state.mode !== 'play') return;
    var step = 'PRESS SPACE TO SCAN — THE SITES WILL LIGHT UP';
    if (onboarding.hasScanned && !onboarding.hasFoundFirst) step = 'FLY TO A GLINT — THE FIRST FIND IS +18 CHARTS';
    if (onboarding.hasFoundFirst && !onboarding.hasBankedFirst) step = 'CHAIN STARTED — FLY TO A BEACON AND PRESS B TO BANK';
    if (onboarding.hasBankedFirst && !onboarding.hasJumped) step = 'PRESS M FOR THE CHART — BURN CHARTS TO JUMP FARTHER';
    if (onboarding.hasBankedFirst && onboarding.hasJumped) return;
    ctx.save();
    ctx.font = 'bold 17px system-ui, sans-serif';
    var tw = ctx.measureText(step).width;
    var x = (1280 - tw) / 2;
    var y = 720 - 64;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
    ctx.beginPath();
    ctx.roundRect(x - 14, y - 22, tw + 28, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#7FE08A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#7FE08A';
    ctx.fillText(step, x, y);
    ctx.restore();
  }

  BOB.register('FirstMoveHint', {
    render: render
  });
})(window.BOB);
