// strandedUi.js — stranded: the run, broken open, honestly.
// The full-screen strand report: what chain broke, what it was worth,
// what the oil was, how far the nearest lit beacon was, and — when the
// forecast had warned — the warning itself, with the sol it warned on.
// No invented causes, no "you jumped on 112 oil". The numbers are the
// telemetry. Under the report, the one key that matters: fly again.
(function registerStrandedUi(BOB) {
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
    var chainBreak = state.chainBreak || {};
    if (!chainBreak.active && !(state.lastStrandReport)) return;
    var report = BOB.WhyStranded ? BOB.WhyStranded.buildReport(state) : { headline: 'STRANDED.', lines: [] };
    ctx.save();
    // The veil is dim enough for a fail screen but thin enough that
    // the nebula behind it stays visible — the old 0.82 left the frame
    // nearly black. Text still sits on ~72% dark, so contrast holds.
    ctx.fillStyle = 'rgba(20, 8, 6, 0.72)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#E4572E';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STRANDED', 640, 150);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(report.headline, 640, 192);
    ctx.textAlign = 'left';
    ctx.font = '16px system-ui, sans-serif';
    var lines = report.lines || [];
    var y = 250;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      ctx.fillStyle = line.indexOf('FORECAST WARNED') === 0 ? '#FFB347' : '#F2E8D5';
      ctx.fillText('· ' + line, 240, y + i * 30);
    }
    ctx.fillStyle = 'rgba(242, 232, 213, 0.7)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE BANKED CHARTS ARE SAFE. THE HOLD IS GONE. PRESS ANY KEY TO KEEP FLYING.', 640, y + lines.length * 30 + 40);
    ctx.restore();
  }

  BOB.register('StrandedUi', {
    render: render
  });
})(window.BOB);
