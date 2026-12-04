(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var H = BOB.CONST.VIEW_H;
    var d = state.debrief || BOB.DebriefBuilder.build(state, 0);

    // Warm translucent twilight wash over nebula backdrop
    ctx.save();
    ctx.fillStyle = 'rgba(11, 34, 40, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 1. HUGE VICTORY / RUN COMPLETE HEADLINE
    BOB.UiTheme.drawGlassCard(ctx, 70, 22, W - 140, 92, {
      radius: 14,
      fill: d.victory ? 'rgba(24, 58, 56, 0.90)' : 'rgba(16, 42, 48, 0.90)',
      stroke: d.rankColor,
      lineWidth: 2.6
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 38px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = d.rankColor;
    ctx.fillText(d.headline, W * 0.5, 56);

    ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#F2E8D5';
    var subLine =
      BOB.META.shipName +
      '  ·  RANK ' +
      d.rank +
      ' (' +
      d.rankTitle +
      ')' +
      (state.isNewBest ? '  ·  ★ NEW BEST' : '');
    ctx.fillText(subLine, W * 0.5, 92);

    // 2. BLOCK 1 — HUGE MISSION TOTALS (7 real tiles)
    var totals = [
      { label: 'SOLS', val: d.sols + '/6', color: '#F2E8D5' },
      { label: 'SITES', val: d.sitesFound + '/' + d.sitesTotal, color: '#5BE8A5' },
      { label: 'BEST CHAIN', val: 'x' + d.bestChain, color: '#FFE49E' },
      { label: 'REFITS', val: d.refitsInstalled + '/' + d.refitsTotal, color: '#8AE8F5' },
      { label: 'FEATS', val: d.featsUnlocked + '/' + d.featsTotal, color: '#F5B942' },
      { label: 'OIL BOUGHT', val: '' + d.oilBought, color: '#C8F5D4' },
      { label: 'CHARTS BURNED', val: '' + d.chartsBurned, color: '#FF9E70' }
    ];

    var stripX = 70;
    var stripY = 130;
    var stripW = W - 140;
    var tileGap = 10;
    var tileW = (stripW - tileGap * (totals.length - 1)) / totals.length;
    var tileH = 96;

    for (var i = 0; i < totals.length; i++) {
      var tx = stripX + i * (tileW + tileGap);
      BOB.UiTheme.drawGlassCard(ctx, tx, stripY, tileW, tileH, {
        radius: 10,
        fill: 'rgba(13, 42, 46, 0.88)',
        stroke: 'rgba(245, 185, 66, 0.45)'
      });

      ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#B8D8D6';
      ctx.fillText(totals[i].label, tx + tileW * 0.5, stripY + 26);

      ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = totals[i].color;
      ctx.fillText(totals[i].val, tx + tileW * 0.5, stripY + 64);
    }

    // 3. BLOCK 2 — SOL 1 -> 6 TIMELINE ARC (ticks + real numbers per sol)
    var arcY = 244;
    var arcH = 148;
    BOB.UiTheme.drawGlassCard(ctx, 70, arcY, stripW, arcH, {
      radius: 12,
      fill: 'rgba(12, 38, 44, 0.88)',
      stroke: 'rgba(245, 185, 66, 0.52)'
    });

    ctx.textAlign = 'left';
    ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('VOYAGE TIMELINE — SOL 1 TO SOL 6 (THE LONG DARK ARC)', 92, arcY + 24);

    var lineY = arcY + 68;
    var leftNodeX = 145;
    var rightNodeX = W - 145;
    var stepX = (rightNodeX - leftNodeX) / 5;

    ctx.strokeStyle = 'rgba(245, 185, 66, 0.48)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(leftNodeX, lineY);
    ctx.lineTo(rightNodeX, lineY);
    ctx.stroke();

    for (var s = 0; s < d.timeline.length; s++) {
      var item = d.timeline[s];
      var nx = leftNodeX + s * stepX;

      ctx.fillStyle = item.reached ? (s === 5 ? '#E4572E' : '#F5B942') : '#29484E';
      ctx.beginPath();
      ctx.arc(nx, lineY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF4CC';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#FFE49E';
      ctx.fillText('SOL ' + item.sol, nx, lineY - 22);

      ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#FFF8E8';
      var shortNote = item.note.length > 18 ? item.note.slice(0, 17) + '…' : item.note;
      ctx.fillText(shortNote, nx, lineY + 28);

      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#9FE8DC';
      ctx.fillText(
        item.reached ? 'Banked ' + BOB.Math2D.formatNumber(item.bankedEnd) : '—',
        nx,
        lineY + 48
      );
    }

    // 4. BLOCK 3 — MANDATORY POSTMORTEM CARD
    var pmY = 410;
    var pmH = 142;
    BOB.UiTheme.drawParchmentCard(ctx, 70, pmY, stripW, pmH, {
      radius: 12,
      stroke: d.postmortem.hasLoss ? '#E4572E' : '#F5B942',
      lineWidth: 2.2
    });

    ctx.textAlign = 'left';
    ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = d.postmortem.hasLoss ? '#B83214' : '#1E6658';
    ctx.fillText('POSTMORTEM & RUN DIAGNOSTIC', 94, pmY + 24);

    ctx.font = '900 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#13282B';
    ctx.fillText(d.postmortem.headline, 94, pmY + 58);

    ctx.font = '700 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#2B4246';
    ctx.fillText(d.postmortem.detail, 94, pmY + 88);

    ctx.font = '800 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#8F4D0A';
    ctx.fillText(d.nextRunTip, 94, pmY + 118);

    // 5. FOOTER — 3-ICON GUIDE (BURN -> CHAIN -> BANK) + NEW RUN BUTTON
    var footY = 574;
    BOB.UiTheme.drawGlassCard(ctx, 70, footY, 820, 108, {
      radius: 12,
      fill: 'rgba(13, 40, 46, 0.88)',
      stroke: 'rgba(245, 185, 66, 0.48)'
    });

    var guide = [
      { icon: '🔥', title: '1. BURN', sub: 'Spend 1-3 charts to jump far' },
      { icon: '⛓', title: '2. CHAIN', sub: 'Multiply finds x2 -> x8' },
      { icon: '⚓', title: '3. BANK', sub: 'Dock at beacon to lock 1,000' }
    ];
    for (var g = 0; g < guide.length; g++) {
      var gx = 92 + g * 268;
      ctx.textAlign = 'left';
      ctx.font = '900 20px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#FFE49E';
      ctx.fillText(guide[g].icon + '  ' + guide[g].title, gx, footY + 38);

      ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#D9ECEA';
      ctx.fillText(guide[g].sub, gx, footY + 70);

      if (g < 2) {
        ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#F5B942';
        ctx.fillText('->', gx + 225, footY + 52);
      }
    }
    ctx.restore();

    BOB.UiTheme.drawButton(
      ctx,
      { x: 910, y: footY, w: 300, h: 108 },
      'NEW VOYAGE [R]',
      {
        variant: 'gold',
        subLabel: 'PLAY AGAIN · BEAT ' + BOB.Math2D.formatNumber(d.banked) + ' CHARTS',
        font: '900 20px "Segoe UI", system-ui, sans-serif',
        radius: 12
      },
      'debrief-newrun-btn',
      function () {
        BOB.Loop.restartRun();
      }
    );
  }

  BOB.register('DebriefUi', {
    render: render
  });
})(window.BOB);
