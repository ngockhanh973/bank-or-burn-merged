(function (BOB) {
  'use strict';

  // Clean 8-key 2x4 control grid
  var KEYS = [
    { key: 'W', label: 'Thrust' },
    { key: 'A / D', label: 'Turn' },
    { key: 'S', label: 'Brake' },
    { key: 'SPACE', label: 'Scan Ping' },
    { key: 'F', label: 'Dock / Bank' },
    { key: 'M', label: 'Star Chart' },
    { key: '1 - 3', label: 'Buy Refit' },
    { key: 'P / R', label: 'Pause / New' }
  ];

  function render(ctx) {
    var w = 440;
    var h = 104;
    var x = BOB.CONST.VIEW_W - w - 16;
    var y = 602;

    BOB.UiTheme.drawGlassCard(ctx, x, y, w, h, {
      radius: 10,
      fill: 'rgba(11, 34, 38, 0.82)',
      stroke: 'rgba(245, 185, 66, 0.45)'
    });

    var cols = 4;
    var cellW = (w - 20) / cols;
    var cellH = 42;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (var i = 0; i < KEYS.length; i++) {
      var col = i % cols;
      var row = Math.floor(i / cols);
      var cx = x + 10 + col * cellW + cellW * 0.5;
      var cy = y + 10 + row * cellH + cellH * 0.5;

      // Keycap pill
      ctx.fillStyle = 'rgba(245, 185, 66, 0.16)';
      BOB.UiTheme.roundRectPath(ctx, cx - 44, cy - 16, 88, 32, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.52)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#FFE49E';
      ctx.fillText(KEYS[i].key, cx, cy - 5);

      ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#E4ECEA';
      ctx.fillText(KEYS[i].label, cx, cy + 8);
    }

    ctx.restore();
  }

  BOB.register('ControlsGridUi', {
    render: render
  });
})(window.BOB);
