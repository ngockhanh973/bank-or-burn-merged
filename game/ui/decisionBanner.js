(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var dilemma = BOB.DecisionDilemma.buildDilemma(state);
    var advice = BOB.LiveAdvice.getAdvice(state);

    var boxW = 680;
    var boxX = (W - boxW) * 0.5;
    var boxY = 98;
    var boxH = 54;

    var highStakes = state.chain.level >= 5 || state.chain.totalHoldValue >= 220;
    BOB.UiTheme.drawGlassCard(ctx, boxX, boxY, boxW, boxH, {
      radius: 10,
      fill: highStakes ? 'rgba(22, 34, 38, 0.84)' : 'rgba(13, 38, 42, 0.78)',
      stroke: highStakes ? '#F5B942' : 'rgba(91, 232, 165, 0.55)',
      lineWidth: highStakes ? 2.0 : 1.4
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Huge clear dilemma headline
    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = highStakes ? '#FFE49E' : '#F2E8D5';
    ctx.fillText(dilemma.banner, W * 0.5, boxY + 19);

    // Quantified 1-line live advice
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle =
      advice.tone === 'urgent_bank'
        ? '#FF946E'
        : advice.tone === 'bank'
        ? '#F5B942'
        : '#8AF5C8';
    ctx.fillText(advice.line, W * 0.5, boxY + 40);
    ctx.restore();
  }

  BOB.register('DecisionBanner', {
    render: render
  });
})(window.BOB);
