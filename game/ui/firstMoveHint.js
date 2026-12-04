(function (BOB) {
  'use strict';

  function drawFlashingArrow(ctx, x1, y1, x2, y2, pulse) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var dist = BOB.Math2D.dist(x1, y1, x2, y2);
    if (dist < 60) return;

    var startX = x1 + Math.cos(ang) * 76;
    var startY = y1 + Math.sin(ang) * 76;
    var endX = x2 - Math.cos(ang) * 34;
    var endY = y2 - Math.sin(ang) * 34;
    var alpha = 0.65 + 0.35 * Math.sin(pulse * 1.8);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#FFE49E';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#F5B942';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Bold arrowhead
    ctx.fillStyle = '#FFE49E';
    ctx.beginPath();
    ctx.moveTo(endX + Math.cos(ang) * 14, endY + Math.sin(ang) * 14);
    ctx.lineTo(endX + Math.cos(ang + 2.45) * 16, endY + Math.sin(ang + 2.45) * 16);
    ctx.lineTo(endX + Math.cos(ang - 2.45) * 16, endY + Math.sin(ang - 2.45) * 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render(ctx, state) {
    var W = BOB.CONST.VIEW_W;
    var pulse = state.onboarding.arrowPulse;

    // 1. Start-of-run 5-second onboarding hint (before first glint collected)
    if (!state.onboarding.hasFoundFirst) {
      var target = BOB.GlintBeaconCue.getNearestRevealedTarget(state);
      if (target) {
        var sp = BOB.Camera.worldToScreen(state.camera, state.ship.x, state.ship.y);
        var gp = BOB.Camera.worldToScreen(state.camera, target.site.x, target.site.y);
        drawFlashingArrow(ctx, sp.x, sp.y, gp.x, gp.y, pulse);
      }

      var text = 'PRESS W TO THRUST  ->  FLY INTO THE GREEN GLINT (1 CHART · CHAIN x2)';
      var bw = 668;
      var bx = (W - bw) * 0.5;
      var by = 540;

      ctx.save();
      BOB.UiTheme.drawParchmentCard(ctx, bx, by, bw, 46, {
        radius: 10,
        stroke: '#F5B942',
        lineWidth: 2.5
      });
      ctx.font = '900 16px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#13282B';
      ctx.fillText(text, W * 0.5, by + 23);
      ctx.restore();
      return;
    }

    // 2. Second onboarding milestone: right after first find, show beacon dock cue!
    if (!state.onboarding.hasBankedFirst && state.localBeacon && state.chain.totalHoldValue > 0) {
      var msg =
        state.ship.nearBeacon
          ? 'PRESS [F] NOW TO DOCK & BANK +' + state.chain.totalHoldValue + ' SAFE'
          : 'FLY TO ' + state.localBeacon.name.toUpperCase() + ' BEACON · DOCK (F) TO BANK ' + state.chain.totalHoldValue + ' SAFE  |  OR PUSH CHAIN';
      var bw2 = 640;
      var bx2 = (W - bw2) * 0.5;
      var by2 = 544;
      BOB.UiTheme.drawGlassCard(ctx, bx2, by2, bw2, 38, {
        radius: 9,
        fill: 'rgba(13, 44, 46, 0.88)',
        stroke: '#FFE49E',
        lineWidth: 1.8
      });
      ctx.save();
      ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFE49E';
      ctx.fillText(msg, W * 0.5, by2 + 19);
      ctx.restore();
    }
  }

  BOB.register('FirstMoveHint', {
    render: render
  });
})(window.BOB);
