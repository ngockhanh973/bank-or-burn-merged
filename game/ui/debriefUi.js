// debriefUi.js — the debrief screen: the run, in numbers that add up.
// The full-screen end-of-run report: the rank headline, the six-sol
// timeline (gains that sum exactly to the headline — a cumulative total
// that never falls), the stats that matter, the rival board, and the
// postmortem's one fix for next run. Everything here is a ledger sum or
// a stats counter. If a number looks wrong, the ledger shows the event
// that made it.
(function registerDebriefUi(BOB) {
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
    var debrief = state.debrief || (BOB.DebriefBuilder ? BOB.DebriefBuilder.build(state, state.stats && state.stats.endReason === 'longDark') : null);
    if (!debrief) return;
    var postmortem = BOB.Postmortem ? BOB.Postmortem.buildPostmortem(state, debrief) : null;
    ctx.save();
    // The debrief used to paint the whole frame flat dark — the set's
    // weakest polish point. Paint the deep-space backdrop first, then
    // a near-opaque veil: ~15% of the nebula and a few stars stay
    // visible behind the ledger, and every number keeps its contrast.
    // The nebula's own opaque base covers the composer's worlds and
    // ship underneath, so nothing but deep space shows through.
    if (BOB.NebulaBackdrop && typeof BOB.NebulaBackdrop.render === 'function') {
      try { BOB.NebulaBackdrop.render(ctx, state); } catch (err) { /* backdrop is best-effort */ }
    } else {
      ctx.fillStyle = '#06121C';
      ctx.fillRect(0, 0, 1280, 720);
    }
    if (BOB.StarfieldRender && typeof BOB.StarfieldRender.render === 'function') {
      try { BOB.StarfieldRender.render(ctx, state); } catch (err) { /* stars are best-effort */ }
    }
    ctx.fillStyle = 'rgba(6, 16, 24, 0.86)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(debrief.headline, 640, 76);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(debrief.rankLine, 640, 108);
    ctx.textAlign = 'left';
    var x = 140;
    var y = 150;
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('THE SIX SOLS — GAINS SUM TO THE HEADLINE', x, y);
    var colW = 160;
    for (var s = 0; s < 6; s++) {
      var sol = debrief.sols[s];
      var cx = x + s * colW;
      ctx.fillStyle = 'rgba(242, 232, 213, 0.08)';
      ctx.beginPath();
      ctx.roundRect(cx, y + 12, colW - 12, 84, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#F2E8D5';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText('SOL ' + sol.sol, cx + 10, y + 36);
      ctx.fillStyle = '#7FE08A';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText('+' + sol.bankedGain, cx + 10, y + 64);
      ctx.fillStyle = 'rgba(242, 232, 213, 0.7)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('TOTAL ' + sol.bankedEnd, cx + 10, y + 84);
    }
    y = 290;
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('THE RUN, COUNTED', x, y);
    var lines = debrief.lines.slice(2);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '15px system-ui, sans-serif';
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + 26 + i * 24);
    }
    if (postmortem) {
      var py = y + 26 + lines.length * 24 + 18;
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText('POSTMORTEM', x, py);
      ctx.fillStyle = '#F2E8D5';
      ctx.font = '15px system-ui, sans-serif';
      for (var p = 0; p < postmortem.lines.length; p++) {
        ctx.fillText('· ' + postmortem.lines[p], x, py + 26 + p * 24);
      }
    }
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS R FOR A NEW RUN — SAME SEED, NEW CHOICES', 640, 692);
    ctx.restore();
  }

  BOB.register('DebriefUi', {
    render: render
  });
})(window.BOB);
