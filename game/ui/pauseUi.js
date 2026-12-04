(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 30, 36, 0.65)';
    ctx.fillRect(0, 0, W, H);

    var bw = 420;
    var bh = 230;
    var bx = (W - bw) * 0.5;
    var by = (H - bh) * 0.5;

    BOB.UiTheme.drawGlassCard(ctx, bx, by, bw, bh, {
      radius: 14,
      fill: 'rgba(13, 38, 44, 0.94)',
      stroke: '#F5B942',
      lineWidth: 2
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('VOYAGE PAUSED', W * 0.5, by + 46);

    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#D9E8E6';
    ctx.fillText('BANKED ' + BOB.Math2D.formatNumber(state.banked) + '/1,000 · ' + BOB.SolClock.formatCountdown(state.clock), W * 0.5, by + 84);
    ctx.restore();

    BOB.UiTheme.drawButton(
      ctx,
      { x: bx + 42, y: by + 114, w: bw - 84, h: 42 },
      'RESUME FLIGHT [P]',
      { variant: 'gold', font: '900 14px "Segoe UI", system-ui, sans-serif' },
      'pause-resume-btn',
      function () {
        BOB.GameState.setMode(state, 'play');
      }
    );

    BOB.UiTheme.drawButton(
      ctx,
      { x: bx + 42, y: by + 166, w: bw - 84, h: 42 },
      'NEW RUN [R]',
      { variant: 'teal', font: '800 14px "Segoe UI", system-ui, sans-serif' },
      'pause-newrun-btn',
      function () {
        BOB.Loop.restartRun();
      }
    );
  }

  BOB.register('PauseUi', {
    render: render
  });
})(window.BOB);
