(function (BOB) {
  'use strict';

  function render(ctx, state, rect) {
    BOB.UiTheme.drawGlassCard(ctx, rect.x, rect.y, rect.w, rect.h, {
      radius: 12,
      fill: 'rgba(11, 34, 38, 0.90)',
      stroke: 'rgba(245, 185, 66, 0.60)',
      lineWidth: 1.6
    });

    var dilemma = BOB.DecisionDilemma.buildDilemma(state);
    var canOil = BOB.OilShop.canBuyOil(state);
    var lines = BOB.RefitCatalog.listLines();

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Header
    ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('REFIT BAY (12) · ' + BOB.RefitSummary.formatCountBadge(state.refits) + ' INSTALLED', rect.x + 14, rect.y + 22);

    // Refuel Oil button
    var oilBtn = { x: rect.x + 12, y: rect.y + 40, w: rect.w - 24, h: 38 };
    BOB.UiTheme.drawButton(
      ctx,
      oilBtn,
      'BUY +40 OIL (25 BANKED)  ·  NOW ' + Math.round(state.oil.current) + '/' + Math.round(state.oil.max),
      {
        variant: 'teal',
        disabled: !canOil,
        font: '800 12px "Segoe UI", system-ui, sans-serif'
      },
      'buy-oil-btn',
      function () {
        BOB.OilShop.buyOil(state);
      }
    );

    // 4 Lines x 3 Tiers Refit Matrix (12 refits, 60 / 150 / 300)
    var gridY = rect.y + 92;
    var rowH = 92;
    var colW = (rect.w - 32) / 3;

    for (var l = 0; l < lines.length; l++) {
      var lineKey = lines[l];
      var ry = gridY + l * rowH;

      ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#A6FFD4';
      ctx.textAlign = 'left';
      ctx.fillText(lineKey.toUpperCase() + ' LINE', rect.x + 14, ry + 8);

      for (var t = 1; t <= 3; t++) {
        var def = BOB.RefitCatalog.getByLineTier(lineKey, t);
        var status = BOB.RefitState.getStatusForRefit(state.refits, def, state.banked);
        var cellRect = {
          x: rect.x + 12 + (t - 1) * (colW + 4),
          y: ry + 18,
          w: colW,
          h: 64
        };

        var fill =
          status === 'installed'
            ? 'rgba(72, 168, 128, 0.34)'
            : status === 'buyable'
            ? 'rgba(245, 185, 66, 0.24)'
            : 'rgba(16, 40, 46, 0.72)';
        var stroke =
          status === 'installed'
            ? '#5BE8A5'
            : status === 'buyable'
            ? '#FFE49E'
            : 'rgba(140, 175, 178, 0.30)';

        BOB.UiTheme.drawGlassCard(ctx, cellRect.x, cellRect.y, cellRect.w, cellRect.h, {
          radius: 7,
          fill: fill,
          stroke: stroke,
          lineWidth: status === 'buyable' ? 1.8 : 1.1
        });

        ctx.textAlign = 'center';
        ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = status === 'locked' ? 'rgba(200,215,215,0.55)' : '#FFF8E8';
        ctx.fillText('T' + t + ' ' + def.name.split(' ')[0], cellRect.x + cellRect.w * 0.5, cellRect.y + 16);

        ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = status === 'installed' ? '#A6FFD4' : '#D9E8E6';
        ctx.fillText(def.effectLabel, cellRect.x + cellRect.w * 0.5, cellRect.y + 33);

        ctx.font = '800 10.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle =
          status === 'installed'
            ? '#5BE8A5'
            : status === 'buyable'
            ? '#FFE49E'
            : status === 'locked'
            ? '#8FA5A8'
            : '#F2A365';
        ctx.fillText(
          status === 'installed' ? 'INSTALLED' : status === 'locked' ? 'LOCKED (' + def.price + ')' : def.price + ' BANKED',
          cellRect.x + cellRect.w * 0.5,
          cellRect.y + 51
        );

        if (status === 'buyable') {
          (function (refitId) {
            BOB.Input.registerRegion('refit-' + refitId, cellRect, function () {
              BOB.RefitShop.buyRefit(state, refitId);
            });
          })(def.id);
        }
      }
    }

    // Divider above the 2 BIG DILEMMA BUTTONS
    var btnTop = rect.y + rect.h - 122;
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, btnTop - 10);
    ctx.lineTo(rect.x + rect.w - 12, btnTop - 10);
    ctx.stroke();

    // BIG BUTTON 1: BANK NOW (+412 SAFE)
    var bankRect = { x: rect.x + 12, y: btnTop, w: rect.w - 24, h: 50 };
    BOB.UiTheme.drawButton(
      ctx,
      bankRect,
      dilemma.bankButtonLabel,
      {
        variant: 'gold',
        subLabel: state.localBeacon ? 'SAFE DEPOSIT · CHAIN RESETS x1' : 'WARP/FLY TO NEAREST BEACON',
        font: '900 15px "Segoe UI", system-ui, sans-serif'
      },
      'dilemma-bank-btn',
      function () {
        BOB.BeaconServices.performBankOrReturn(state);
      }
    );

    // BIG BUTTON 2: PUSH ON (CHAIN x7)
    var pushRect = { x: rect.x + 12, y: btnTop + 58, w: rect.w - 24, h: 50 };
    BOB.UiTheme.drawButton(
      ctx,
      pushRect,
      dilemma.pushButtonLabel,
      {
        variant: 'teal',
        subLabel: 'NEXT FIND ~+' + BOB.Math2D.formatNumber(dilemma.nextFind) + ' · RISK -' + BOB.Math2D.formatNumber(dilemma.holdVal),
        font: '900 15px "Segoe UI", system-ui, sans-serif'
      },
      'dilemma-push-btn',
      function () {
        if (state.ship.docked) BOB.Docking.undock(state);
        else BOB.GameState.setMode(state, 'play');
      }
    );

    ctx.restore();
  }

  BOB.register('RefitShopUi', {
    render: render
  });
})(window.BOB);
