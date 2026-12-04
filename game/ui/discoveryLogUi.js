(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var x = 16;
    var y = 602;
    var w = 510;
    var h = 104;

    BOB.UiTheme.drawGlassCard(ctx, x, y, w, h, {
      radius: 10,
      fill: 'rgba(11, 34, 38, 0.82)',
      stroke: 'rgba(245, 185, 66, 0.45)'
    });

    var lines = BOB.DiscoveryLog.getRecentLines(state.discoveryLog, 3);
    var callout = BOB.StoryCallouts.getCalloutForState(state);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Header + story callout
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#F5B942';
    ctx.fillText('DISCOVERY LOG', x + 12, y + 15);

    ctx.font = 'italic 600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFE49E';
    var shortCallout = callout.length > 62 ? callout.slice(0, 61) + '…' : callout;
    ctx.fillText('"' + shortCallout + '"', x + w - 12, y + 15);

    // 3 Real discovery log lines
    ctx.textAlign = 'left';
    ctx.font = '600 12.5px "Segoe UI", system-ui, sans-serif';
    if (lines.length === 0) {
      ctx.fillStyle = 'rgba(242, 232, 213, 0.72)';
      ctx.fillText('S1 Saltspire Haven — Press W into the green glint or Space to scan.', x + 12, y + 40);
      ctx.fillText('S1 24 systems · 96 sites · 60 feats awaiting chart-runner.', x + 12, y + 62);
      ctx.fillText('S1 Bank 1,000 charts before Sol 6 to earn CHARTMASTER.', x + 12, y + 84);
    } else {
      for (var i = 0; i < lines.length; i++) {
        var entry = lines[i];
        ctx.fillStyle =
          entry.type === 'strand' || entry.type === 'doom'
            ? '#FF946E'
            : entry.type === 'bank' || entry.type === 'feat'
            ? '#FFE49E'
            : '#C9F5E8';
        var txt = entry.text.length > 64 ? entry.text.slice(0, 63) + '…' : entry.text;
        ctx.fillText('• ' + txt, x + 12, y + 40 + i * 22);
      }
    }

    ctx.restore();
  }

  BOB.register('DiscoveryLogUi', {
    render: render
  });
})(window.BOB);
