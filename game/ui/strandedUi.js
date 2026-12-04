(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var report = state.lastStrandReport || BOB.WhyStranded.buildReport(state, 'OIL_DRY');

    // Subtle coral edge threat vignette (keeps drifting ship & fog wall clearly visible in center!)
    ctx.save();
    var vig = ctx.createRadialGradient(W * 0.56, 310, 140, W * 0.5, 360, 740);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(130, 32, 18, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, BOB.CONST.VIEW_H);
    ctx.restore();

    // 1. Real Stranded HUD Top Strip
    BOB.UiTheme.drawGlassCard(ctx, 130, 16, W - 260, 44, {
      radius: 10,
      fill: 'rgba(20, 26, 30, 0.88)',
      stroke: '#E4572E',
      lineWidth: 1.8
    });

    ctx.save();
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFE4D8';
    ctx.fillText(
      'OIL ' +
        Math.round(state.oil.current) +
        '/' +
        Math.round(state.oil.max) +
        '  ·  HOLD 0/' +
        state.chain.holdCapacity +
        '  ·  BANKED ' +
        BOB.Math2D.formatNumber(state.banked) +
        '/' +
        BOB.Math2D.formatNumber(state.targetBanked) +
        '  ·  SOL ' +
        state.clock.sol +
        '/6  ·  ' +
        BOB.SolClock.formatCountdown(state.clock),
      W * 0.5,
      38
    );

    // 2. Huge Coral-Red Failure Headline
    BOB.UiTheme.drawGlassCard(ctx, 170, 72, W - 340, 68, {
      radius: 12,
      fill: 'rgba(164, 42, 22, 0.90)',
      stroke: '#FFC2A8',
      lineWidth: 2.2
    });
    ctx.font = '900 30px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFF7F0';
    ctx.fillText(report.headline, W * 0.5, 106);

    // 3. WHY YOU STRANDED — Mandatory Failure Diagnostic Card (lower band so ship + breaking chain stay visible!)
    var cardW = 940;
    var cardX = (W - cardW) * 0.5;
    var cardY = 446;
    var cardH = 192;

    BOB.UiTheme.drawParchmentCard(ctx, cardX, cardY, cardW, cardH, {
      radius: 12,
      stroke: '#E4572E',
      lineWidth: 2.5
    });

    ctx.textAlign = 'left';
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#B83214';
    ctx.fillText('WHY YOU STRANDED  —  FAILURE DIAGNOSTIC', cardX + 22, cardY + 24);

    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#13282B';
    ctx.fillText(report.whatBroke, cardX + 22, cardY + 58);

    ctx.font = '700 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#2A4044';
    ctx.fillText('AT LOAD:  ' + report.atLoad, cardX + 22, cardY + 88);
    ctx.fillText(report.forecastLine + '  ·  ' + report.lastSafeChance, cardX + 22, cardY + 116);

    // Highlighted actionable FIX strip
    BOB.UiTheme.drawGlassCard(ctx, cardX + 18, cardY + 136, cardW - 36, 42, {
      radius: 8,
      fill: 'rgba(14, 58, 58, 0.94)',
      stroke: '#F5B942',
      lineWidth: 1.6
    });
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText(report.fixLine, cardX + 34, cardY + 157);
    ctx.restore();

    // 4. Recovery / New Run buttons
    BOB.UiTheme.drawButton(
      ctx,
      { x: W * 0.5 - 320, y: 652, w: 360, h: 48 },
      '[F] TOW TO NEAREST BEACON (CONTINUE)',
      { variant: 'gold', font: '900 14px "Segoe UI", system-ui, sans-serif' },
      'strand-recover-btn',
      function () {
        BOB.DriftMonitor.recoverFromStrand(state);
      }
    );

    BOB.UiTheme.drawButton(
      ctx,
      { x: W * 0.5 + 60, y: 652, w: 260, h: 48 },
      '[R] NEW RUN',
      { variant: 'coral', font: '900 14px "Segoe UI", system-ui, sans-serif' },
      'strand-newrun-btn',
      function () {
        BOB.Loop.restartRun();
      }
    );
  }

  BOB.register('StrandedUi', {
    render: render
  });
})(window.BOB);
