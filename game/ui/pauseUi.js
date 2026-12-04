// pauseUi.js — paused: the run waits, the fog does not (it does, actually).
// A plain overlay: the run is paused, the numbers are frozen, and the
// keys to resume are printed. The fog waits too — the clock stops with
// the run, because a pause that kills you is not a pause.
(function registerPauseUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state) {
    state = getState(state);
    if (!state || !state.paused) return;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 10, 0.7)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 330);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '17px system-ui, sans-serif';
    var banked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    ctx.fillText('BANKED ' + banked + ' · HOLD ' + ((state.chain && state.chain.totalHoldValue) || 0) + ' · SOL ' + ((state.clock && state.clock.sol) || 1) + '/6', 640, 368);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.7)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('P OR ESC TO RESUME · R TO RESTART THE RUN', 640, 404);
    ctx.restore();
  }

  BOB.register('PauseUi', {
    render: render
  });
})(window.BOB);
