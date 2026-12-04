(function (BOB) {
  'use strict';

  function drawSiteShape(ctx, shape, r, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;

    if (shape === 'diamond' || shape === 'chevron') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 0.85, 0);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(-r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (shape === 'hex' || shape === 'crate') {
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
        var px = Math.cos(a) * r;
        var py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (shape === 'ring' || shape === 'star') {
      // Brass astrolabe ring + star core
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFF6D8';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.65);
      ctx.lineTo(r * 0.48, 0);
      ctx.lineTo(0, r * 0.65);
      ctx.lineTo(-r * 0.48, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Wonder: 6-point radiant crown
      ctx.beginPath();
      for (var s = 0; s < 12; s++) {
        var ang = (s / 12) * Math.PI * 2;
        var rad = s % 2 === 0 ? r * 1.25 : r * 0.52;
        var sx = Math.cos(ang) * rad;
        var sy = Math.sin(ang) * rad;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function render(ctx, state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);

    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var site = state.activeSystemSites[i];
      if (site.harvested) continue;

      var vis = BOB.FogVisibility.getSiteVisibility(state, site);
      if (vis <= 0.05) continue;

      var pt = BOB.Camera.worldToScreen(state.camera, site.x, site.y);
      var spec = BOB.GlintEntity.getGlintVisualSpec(site);
      var pulse = 0.85 + 0.15 * Math.sin(site.pulsePhase);
      var estVal = BOB.ChainMultiplier.computeFindValue(site.baseValue, state.chain.level, sys.currentFogTier);

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.globalAlpha = vis;

      // Luminous emerald/gold aura halo
      var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, spec.glowRadius * pulse);
      glow.addColorStop(0, 'rgba(255, 255, 240, 0.92)');
      glow.addColorStop(0.28, site.color);
      glow.addColorStop(0.65, 'rgba(91, 232, 165, 0.22)');
      glow.addColorStop(1, 'rgba(91, 232, 165, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, spec.glowRadius * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Rotating sonar-target ring if revealed
      if (site.revealed) {
        ctx.save();
        ctx.rotate(site.pulsePhase * 0.35);
        ctx.strokeStyle = site.color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, spec.radius + 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Distinct faceted/architectural glint object
      ctx.save();
      ctx.rotate(Math.sin(site.pulsePhase * 0.5) * 0.16);
      drawSiteShape(ctx, site.shape, spec.radius, site.color);
      ctx.restore();

      // Readable value & tier tag
      if (site.revealed || vis > 0.6) {
        var tag = site.tier.toUpperCase() + ' +' + BOB.Math2D.formatNumber(estVal);
        ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
        var tw = ctx.measureText(tag).width;
        ctx.fillStyle = 'rgba(11, 34, 38, 0.85)';
        BOB.UiTheme.roundRectPath(ctx, -tw * 0.5 - 8, spec.radius + 15, tw + 16, 20, 5);
        ctx.fill();
        ctx.strokeStyle = site.color;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.fillStyle = spec.labelColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, 0, spec.radius + 25);
      }

      ctx.restore();
    }
  }

  BOB.register('GlintRender', {
    render: render
  });
})(window.BOB);
