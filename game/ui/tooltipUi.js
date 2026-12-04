(function (BOB) {
  'use strict';

  function renderFeatToast(ctx, state) {
    var active = state.featToast && state.featToast.active;
    if (!active || state.mode !== 'play') return;

    var w = 290;
    var h = 46;
    var x = BOB.CONST.VIEW_W - w - 16;
    var y = 546;

    BOB.UiTheme.drawParchmentCard(ctx, x, y, w, h, {
      radius: 9,
      stroke: '#F5B942',
      lineWidth: 2
    });

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#13282B';
    ctx.fillText(active.title, x + 12, y + 17);
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#9C5C14';
    ctx.fillText(active.subtitle, x + 12, y + 35);
    ctx.restore();
  }

  function renderSystemTooltip(ctx, state, rect) {
    if (!state.hoveredSystemId) return;
    var ds = BOB.WorldDatasheets.getDatasheet(state, state.hoveredSystemId);
    var p = BOB.Input.pointer;
    var w = 236;
    var h = 84;
    var tx = BOB.Math2D.clamp(p.x + 14, rect.x + 8, rect.x + rect.w - w - 8);
    var ty = BOB.Math2D.clamp(p.y - h - 10, rect.y + 8, rect.y + rect.h - h - 8);

    BOB.UiTheme.drawGlassCard(ctx, tx, ty, w, h, {
      radius: 8,
      fill: 'rgba(9, 28, 32, 0.94)',
      stroke: '#FFE49E'
    });

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText(ds.name.toUpperCase() + ' (T' + ds.fogTier + ')', tx + 10, ty + 16);

    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#A6FFD4';
    ctx.fillText(ds.worldClass + ' · Sites ' + ds.openSites + '/' + ds.totalSites, tx + 10, ty + 35);

    ctx.fillStyle = '#F2E8D5';
    ctx.fillText('Beacon: ' + ds.beaconName + ' · Fog x' + ds.fogMult.toFixed(2), tx + 10, ty + 53);

    ctx.font = '500 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#C9DAD8';
    ctx.fillText(ds.desc.slice(0, 38) + (ds.desc.length > 38 ? '…' : ''), tx + 10, ty + 70);
    ctx.restore();
  }

  BOB.register('TooltipUi', {
    renderFeatToast: renderFeatToast,
    renderSystemTooltip: renderSystemTooltip
  });
})(window.BOB);
