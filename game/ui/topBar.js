(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var barW = 1040;
    var barX = (W - barW) * 0.5;
    var barY = 32;
    var barH = 58;

    BOB.UiTheme.drawGlassCard(ctx, barX, barY, barW, barH, {
      radius: 10,
      fill: 'rgba(11, 34, 38, 0.80)',
      stroke: 'rgba(245, 185, 66, 0.52)',
      lineWidth: 1.5
    });

    var featProg = BOB.FeatProgress.getProgress(state);
    var siteMet = BOB.SiteMetrics.computeMetrics(state);
    var urgency = BOB.StormClockUi.getUrgency(state.clock);
    var oilVal = Math.round(state.oil.current);
    var oilMax = Math.round(state.oil.max);

    ctx.save();
    ctx.textBaseline = 'middle';

    // ROW 1: CHAIN xN · HOLD X/10 · WORTH Y   |   FEATS X/60 · SITES X/96
    var row1Y = barY + 18;
    ctx.font = '900 17px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = state.chain.level >= 5 ? '#FFE49E' : '#F5B942';
    ctx.fillText(
      'CHAIN x' +
        state.chain.level +
        '  ·  HOLD ' +
        state.chain.hold.length +
        '/' +
        state.chain.holdCapacity +
        '  ·  WORTH ' +
        BOB.Math2D.formatNumber(state.chain.totalHoldValue),
      barX + 18,
      row1Y
    );

    ctx.textAlign = 'right';
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#B8EBE4';
    ctx.fillText(
      'FEATS ' + featProg.badge + '  ·  SITES ' + siteMet.harvested + '/' + siteMet.total + '  ·  REFITS ' + BOB.RefitSummary.formatCountBadge(state.refits),
      barX + barW - 18,
      row1Y
    );

    // Subtle divider
    ctx.strokeStyle = 'rgba(242, 232, 213, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(barX + 14, barY + 31);
    ctx.lineTo(barX + barW - 14, barY + 31);
    ctx.stroke();

    // ROW 2: BANKED X/1,000 · OIL X/100 · SOL X/6 · LONG DARK IN MM:SS
    var row2Y = barY + 45;
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F2E8D5';
    var bankedStr = 'BANKED ' + BOB.Math2D.formatNumber(state.banked) + '/' + BOB.Math2D.formatNumber(state.targetBanked);
    ctx.fillText(bankedStr, barX + 18, row2Y);

    var oilColor = state.oil.critical ? '#FF7B54' : state.oil.lowWarn ? '#F5B942' : '#7BF2C6';
    ctx.fillStyle = oilColor;
    ctx.fillText('OIL ' + oilVal + '/' + oilMax, barX + 245, row2Y);

    ctx.fillStyle = '#F2E8D5';
    ctx.fillText('SOL ' + state.clock.sol + '/' + BOB.CONST.TOTAL_SOLS, barX + 410, row2Y);

    ctx.textAlign = 'right';
    ctx.fillStyle = urgency.color;
    ctx.fillText(BOB.SolClock.formatCountdown(state.clock), barX + barW - 18, row2Y);

    ctx.restore();
  }

  BOB.register('TopBar', {
    render: render
  });
})(window.BOB);
