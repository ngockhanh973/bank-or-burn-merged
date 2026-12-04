// forecastPanelUi.js — the forecast, printed before it happens.
// The fog is on a schedule, and the schedule is printed here: which
// beacon goes dark next and when, when tier 3 reaches Merrow, what storm
// the next sol brings, and how many beacons are still lit. A forecast
// is only useful if it is specific — names, sols, numbers — and only
// honest if the postmortem can later say "the forecast warned you".
(function registerForecastPanelUi(BOB) {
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
    var r = rect || { x: 664, y: 400, w: 592, h: 204 };
    var forecast = BOB.ForecastEngine ? BOB.ForecastEngine.buildForecast(state) : { lines: ['NO FORECAST'], warnings: [] };
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.88)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('FORECAST — WHAT THE FOG DOES NEXT', r.x + 14, r.y + 26);
    var lines = forecast.lines || [];
    ctx.font = '14px system-ui, sans-serif';
    for (var i = 0; i < Math.min(lines.length, 6); i++) {
      var line = String(lines[i]);
      var isWarn = (forecast.warnings || []).some(function (w) { return line.indexOf(String(w.text).split(' ')[0]) >= 0; });
      ctx.fillStyle = isWarn ? '#FF7B54' : '#F2E8D5';
      ctx.fillText('· ' + line, r.x + 14, r.y + 50 + i * 20);
    }
    var advice = BOB.LiveAdvice ? BOB.LiveAdvice.getAdvice(state) : null;
    if (advice) {
      ctx.fillStyle = 'rgba(245, 185, 66, 0.12)';
      ctx.beginPath();
      ctx.roundRect(r.x + 14, r.y + r.h - 46, r.w - 28, 32, 8);
      ctx.fill();
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 13px system-ui, sans-serif';
      // The advice already says BEST NOW — never prefix it twice.
      var text = String(advice.text || '');
      if (text.indexOf('BEST NOW:') !== 0) text = 'BEST NOW: ' + text;
      while (text.length > 4 && ctx.measureText(text).width > r.w - 48) {
        text = text.slice(0, -4) + '…';
      }
      ctx.fillText(text, r.x + 24, r.y + r.h - 26);
    }
    ctx.restore();
  }

  BOB.register('ForecastPanelUi', {
    render: render
  });
})(window.BOB);
