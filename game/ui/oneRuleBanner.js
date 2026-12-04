(function (BOB) {
  'use strict';

  function render(ctx) {
    var W = BOB.CONST.VIEW_W;
    ctx.save();
    // Slim 26px top strip — 1 crisp rule line, never half the screen
    ctx.fillStyle = 'rgba(11, 34, 38, 0.86)';
    ctx.fillRect(0, 0, W, 26);

    ctx.strokeStyle = 'rgba(245, 185, 66, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(W, 26);
    ctx.stroke();

    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('BANK OR BURN  —  ' + BOB.META.oneRule, W * 0.5, 13);
    ctx.restore();
  }

  BOB.register('OneRuleBanner', {
    render: render
  });
})(window.BOB);
