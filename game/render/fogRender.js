(function (BOB) {
  'use strict';

  function renderBanks(ctx, state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tierCfg = BOB.FogTiers.getTier(sys.currentFogTier);
    var cam = state.camera;

    // Draw the 3 drifting volumetric cloud banks using pre-baked cloud puff canvases
    for (var i = 0; i < state.fogBanks.length; i++) {
      var b = state.fogBanks[i];
      var puff = BOB.FogShaderCanvas.getPuff(b.tint);
      if (!puff) continue;

      var sx = b.x - cam.x * b.parallax * 0.2;
      var sy = b.y - cam.y * b.parallax * 0.2;
      var alpha = BOB.Math2D.clamp(b.alpha * 0.72 + tierCfg.cloudAlpha * 0.28, 0.12, 0.36);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(puff, sx - b.rx, sy - b.ry, b.rx * 2, b.ry * 2);
      ctx.restore();
    }
  }

  function renderFogWall(ctx, state) {
    var wall = state.fogWall;
    var H = BOB.CONST.VIEW_H;
    var coralGlow = BOB.FogHazards.getCoralEdgeGlow(state);
    var pulse = 0.85 + 0.15 * Math.sin(wall.coralPulse);

    // 1. Build sculpted billowing cloud-wall path along left side of screen
    var pts = [];
    var steps = 28;
    for (var i = 0; i <= steps; i++) {
      var y = (i / steps) * H;
      pts.push({ x: BOB.FogWall.getWallEdgeX(wall, y), y: y });
    }

    // 2. Volumetric dark-teal fog wall body with rich gradient (never flat solid black)
    var maxEdgeX = 0;
    for (var m = 0; m < pts.length; m++) {
      if (pts[m].x > maxEdgeX) maxEdgeX = pts[m].x;
    }

    var bodyGrad = ctx.createLinearGradient(0, 0, Math.max(120, maxEdgeX + 45), 0);
    bodyGrad.addColorStop(0, 'rgba(14, 52, 56, 0.92)');
    bodyGrad.addColorStop(0.58, 'rgba(18, 66, 70, 0.82)');
    bodyGrad.addColorStop(0.86, 'rgba(34, 88, 86, 0.66)');
    bodyGrad.addColorStop(0.96, 'rgba(228, 87, 46, ' + (0.42 * coralGlow) + ')');
    bodyGrad.addColorStop(1, 'rgba(228, 87, 46, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    for (var p = 0; p < pts.length; p++) {
      ctx.lineTo(pts[p].x, pts[p].y);
    }
    ctx.lineTo(-20, H + 10);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 3. Stamp volumetric cloud puffs along the billowing fog wall front
    var bodyPuff = BOB.FogShaderCanvas.getPuff('wallBody');
    var coralPuff = BOB.FogShaderCanvas.getPuff('coralWall');
    if (bodyPuff && coralPuff) {
      for (var k = 0; k < pts.length; k += 2) {
        var pt = pts[k];
        var puffR = 95 + (k % 3) * 28;
        ctx.globalAlpha = 0.56;
        ctx.drawImage(bodyPuff, pt.x - puffR * 1.18, pt.y - puffR * 0.72, puffR * 1.5, puffR * 1.44);
        ctx.globalAlpha = 0.44 * coralGlow * pulse;
        ctx.drawImage(coralPuff, pt.x - puffR * 0.48, pt.y - puffR * 0.6, puffR * 1.1, puffR * 1.2);
      }
    }

    // 4. Glowing coral-red front edge ribbon (#E4572E) — visible threat geometry!
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255, 134, 88, ' + (0.86 * pulse) + ')';
    ctx.lineWidth = 4.2;
    ctx.shadowColor = BOB.CONST.PALETTE.coral;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (var e = 0; e < pts.length; e++) {
      if (e === 0) ctx.moveTo(pts[e].x, pts[e].y);
      else ctx.lineTo(pts[e].x, pts[e].y);
    }
    ctx.stroke();

    // Secondary crisp white-coral core rim
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 206, 178, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 5. Crisp tactical label right along the closing fog front edge (positioned cleanly above ship & chain trail)
    var labelY = 252;
    var labelX = Math.max(18, BOB.FogWall.getWallEdgeX(wall, labelY) + 12);
    var labelText =
      wall.distanceAU <= 0.1
        ? 'FOG WALL — ENGULFING'
        : 'FOG FRONT ' + wall.distanceAU.toFixed(1) + ' AU — CLOSING';

    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    var tw = ctx.measureText(labelText).width;
    var bx = Math.min(labelX, BOB.CONST.VIEW_W * 0.52);
    var by = labelY - 14;

    ctx.fillStyle = 'rgba(20, 30, 34, 0.84)';
    BOB.UiTheme.roundRectPath(ctx, bx, by, tw + 18, 26, 6);
    ctx.fill();
    ctx.strokeStyle = BOB.CONST.PALETTE.coral;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#FFB496';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, bx + 9, by + 13);
    ctx.restore();
  }

  BOB.register('FogRender', {
    renderBanks: renderBanks,
    renderFogWall: renderFogWall
  });
})(window.BOB);
