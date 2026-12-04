(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;

    // Soft translucent nebula veil (keeps space atmosphere alive behind Shot 2!)
    ctx.save();
    ctx.fillStyle = 'rgba(10, 32, 38, 0.56)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Top command strip
    BOB.UiTheme.drawGlassCard(ctx, 16, 12, W - 32, 46, {
      radius: 10,
      fill: 'rgba(11, 34, 38, 0.92)',
      stroke: '#F5B942'
    });

    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var headerTitle =
      state.mode === 'docked' && state.localBeacon
        ? state.localBeacon.name.toUpperCase() + ' BEACON — ROUTE PLANNER & REFIT BAY'
        : 'STAR CHART & ROUTE PLANNER — ' + sys.name.toUpperCase();

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText(headerTitle, 30, 35);

    ctx.font = '800 13.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#F2E8D5';
    ctx.fillText(
      'CHAIN x' +
        state.chain.level +
        ' · WORTH ' +
        BOB.Math2D.formatNumber(state.chain.totalHoldValue) +
        ' · BANKED ' +
        BOB.Math2D.formatNumber(state.banked) +
        '/1,000 · OIL ' +
        Math.round(state.oil.current) +
        '/' +
        Math.round(state.oil.max) +
        ' · ' +
        BOB.SolClock.formatCountdown(state.clock),
      475,
      35
    );
    ctx.restore();

    // Return button
    BOB.UiTheme.drawButton(
      ctx,
      { x: W - 154, y: 19, w: 126, h: 32 },
      state.ship.docked ? 'CAST OFF [F]' : 'FLY [M]',
      { variant: 'teal', font: '800 12px "Segoe UI", system-ui, sans-serif' },
      'modal-close-btn',
      function () {
        if (state.ship.docked) BOB.Docking.undock(state);
        else BOB.GameState.setMode(state, 'play');
      }
    );

    // 3-Column Shot 2 Composition (Star Chart ≥45% width!)
    var chartRect = { x: 16, y: 68, w: 576, h: 528 };
    var forecastRect = { x: 16, y: 604, w: 576, h: 100 };
    var routesRect = { x: 604, y: 68, w: 316, h: 636 };
    var refitRect = { x: 932, y: 68, w: 332, h: 636 };

    BOB.StarChartUi.render(ctx, state, chartRect);
    BOB.ForecastPanelUi.render(ctx, state, forecastRect);
    BOB.RouteCardsUi.render(ctx, state, routesRect);
    BOB.RefitShopUi.render(ctx, state, refitRect);
  }

  BOB.register('DecisionModalUi', {
    render: render
  });
})(window.BOB);
