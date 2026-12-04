(function (BOB) {
  'use strict';

  function render(ctx, state, rect) {
    BOB.UiTheme.drawParchmentCard(ctx, rect.x, rect.y, rect.w, rect.h, {
      radius: 10,
      stroke: '#E4572E',
      lineWidth: 2.0
    });

    var forecast = BOB.ForecastEngine.buildForecast(state);
    var chainProj = BOB.ChainForecast.computeTwoFindProjection(state);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Forecast Header
    ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#B83918';
    ctx.fillText('FOG FORECAST  ·  ' + forecast.survivingBeacons + '/6 BEACONS LIT', rect.x + 14, rect.y + 18);

    // Main forecast warning
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#13282B';
    ctx.fillText(forecast.headline, rect.x + 14, rect.y + 39);

    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#364A4D';
    ctx.fillText(forecast.actionLine, rect.x + 14, rect.y + 58);

    // Chain Forecast quantified gamble bar
    ctx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#8F510A';
    ctx.fillText(chainProj.summaryLine, rect.x + 14, rect.y + 79);

    ctx.restore();
  }

  BOB.register('ForecastPanelUi', {
    render: render
  });
})(window.BOB);
