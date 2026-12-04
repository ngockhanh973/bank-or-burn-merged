(function (BOB) {
  'use strict';

  function render(ctx, state, rect) {
    BOB.UiTheme.drawGlassCard(ctx, rect.x, rect.y, rect.w, rect.h, {
      radius: 12,
      fill: 'rgba(11, 34, 38, 0.88)',
      stroke: 'rgba(245, 185, 66, 0.55)',
      lineWidth: 1.6
    });

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('PICK 1 OF 3 ROUTES (BURN CHARTS)', rect.x + 14, rect.y + 22);

    var routes = state.candidateRoutes || [];
    var cardH = 186;
    var gap = 12;
    var startY = rect.y + 42;
    var accentColors = ['#5BE8A5', '#F5B942', '#FF7B54'];

    for (var i = 0; i < routes.length; i++) {
      var rt = routes[i];
      var cy = startY + i * (cardH + gap);
      var cardRect = { x: rect.x + 12, y: cy, w: rect.w - 24, h: cardH };
      var accent = accentColors[i % 3];

      BOB.UiTheme.drawGlassCard(ctx, cardRect.x, cardRect.y, cardRect.w, cardRect.h, {
        radius: 10,
        fill: rt.canJump ? 'rgba(16, 48, 52, 0.92)' : 'rgba(18, 34, 38, 0.72)',
        stroke: accent,
        lineWidth: 1.7
      });

      // Route Title + Risk badge
      ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = accent;
      ctx.textAlign = 'left';
      ctx.fillText(rt.title, cardRect.x + 12, cardRect.y + 18);

      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = rt.riskTag === 'RISK' ? '#FF7B54' : '#FFE49E';
      ctx.fillText(rt.riskTag + (rt.hasLitBeacon ? ' · ◆ BEACON' : ''), cardRect.x + cardRect.w - 12, cardRect.y + 18);

      // Destination system name & open sites
      ctx.textAlign = 'left';
      ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#FFF8E8';
      ctx.fillText('-> ' + rt.toSystemName + '  (' + rt.openSites + ' sites)', cardRect.x + 12, cardRect.y + 42);

      // Quantified per-leg costs
      ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#F2E8D5';
      ctx.fillText(
        'Burn ' + rt.chartsCost + ' chart' + (rt.chartsCost > 1 ? 's' : '') + '  ·  ' + rt.oilCost + ' oil  ·  ' + rt.solCost.toFixed(1) + ' sol',
        cardRect.x + 12,
        cardRect.y + 68
      );

      ctx.fillStyle = accent;
      ctx.fillText(
        'Fog T' + rt.fogTier + ' (x' + rt.fogMult.toFixed(2) + ')  ·  Next find ~+' + BOB.Math2D.formatNumber(rt.expectedFind),
        cardRect.x + 12,
        cardRect.y + 90
      );

      // Comparison note
      ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#C8DFDC';
      ctx.fillText(
        rt.canJump
          ? 'Spends ' + rt.chartsCost + ' lowest chart(s) from hold to warp.'
          : 'Blocked: ' + rt.reason + ' (collect glints first)',
        cardRect.x + 12,
        cardRect.y + 114
      );

      // Action button
      var btnRect = {
        x: cardRect.x + 12,
        y: cardRect.y + cardRect.h - 46,
        w: cardRect.w - 24,
        h: 34
      };
      (function (routeIdx, rObj) {
        BOB.UiTheme.drawButton(
          ctx,
          btnRect,
          rObj.canJump ? 'BURN ' + rObj.chartsCost + ' & JUMP TO ' + rObj.toSystemName.toUpperCase() : rObj.reason,
          {
            variant: routeIdx === 2 ? 'coral' : routeIdx === 1 ? 'gold' : 'teal',
            disabled: !rObj.canJump,
            font: '800 12px "Segoe UI", system-ui, sans-serif'
          },
          'route-btn-' + routeIdx,
          function () {
            BOB.BurnExecutor.executeRouteIndex(state, routeIdx);
          }
        );
      })(i, rt);
    }

    ctx.restore();
  }

  BOB.register('RouteCardsUi', {
    render: render
  });
})(window.BOB);
