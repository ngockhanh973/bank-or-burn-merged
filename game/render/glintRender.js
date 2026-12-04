// glintRender.js — the sites, as shapes you can read.
// Every site is a glint: a shape, a colour and a pulse, and the shape
// tells you the tier before you read the number — diamond for Glint,
// hex for Cache, star for Relic, ring for Wonder. Revealed sites glow;
// unrevealed ones are faint outlines, found by the scan ping; harvested
// sites go dim; a site a rival took shows the rival's colour as a small
// corner mark. The glint is the thing you fly to, so it is drawn to be
// seen from across the system.
(function registerGlintRender(BOB) {
  function drawShape(ctx, shape, x, y, r) {
    ctx.beginPath();
    if (shape === 'diamond') {
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
    } else if (shape === 'hex') {
      for (var i = 0; i < 6; i++) {
        var a = Math.PI / 3 * i - Math.PI / 6;
        var px = x + Math.cos(a) * r;
        var py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (shape === 'star') {
      for (var j = 0; j < 10; j++) {
        var ang = Math.PI / 5 * j - Math.PI / 2;
        var rad = j % 2 === 0 ? r : r * 0.45;
        var sx = x + Math.cos(ang) * rad;
        var sy = y + Math.sin(ang) * rad;
        if (j === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    } else {
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  }

  function render(ctx, state) {
    var sites = state.activeSystemSites || state.sites || [];
    var cam = state.camera || {};
    var time = state.time || 0;
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.systemId !== state.currentSystemId) continue;
      var p = toScreen(site.x || 0, site.y || 0);
      if (p.x < -60 || p.x > 1340 || p.y < -60 || p.y > 780) continue;
      var pulse = 0.7 + 0.3 * Math.sin(time * 2.2 + (site.pulsePhase || 0));
      var r = 7 + (site.tier || 1) * 2.5;
      ctx.save();
      if (site.harvested) {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = site.color || '#7FE08A';
        ctx.lineWidth = 1.5;
        drawShape(ctx, site.shape || 'diamond', p.x, p.y, r * 0.7);
        ctx.stroke();
        if (site.harvestedByRival) {
          var rivalColor = '#FF7B54';
          if (state.rivals && state.rivals.list) {
            for (var q = 0; q < state.rivals.list.length; q++) {
              if (state.rivals.list[q].id === site.harvestedByRival) rivalColor = state.rivals.list[q].color;
            }
          }
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = rivalColor;
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillText('TAKEN', p.x + r, p.y - r);
        }
        ctx.restore();
        continue;
      }
      if (!site.revealed) {
        ctx.globalAlpha = 0.35 * pulse;
        ctx.strokeStyle = site.color || '#7FE08A';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        drawShape(ctx, site.shape || 'diamond', p.x, p.y, r);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }
      var glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 3);
      glow.addColorStop(0, (site.color || '#7FE08A') + '');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.35 * pulse;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = site.color || '#7FE08A';
      drawShape(ctx, site.shape || 'diamond', p.x, p.y, r * (0.85 + 0.15 * pulse));
      ctx.fill();
      ctx.fillStyle = 'rgba(8, 20, 28, 0.85)';
      drawShape(ctx, site.shape || 'diamond', p.x, p.y, r * 0.4);
      ctx.fill();
      ctx.fillStyle = '#F2E8D5';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(site.kindName || '', p.x, p.y + r + 14);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }

  BOB.register('GlintRender', {
    render: render,
    drawShape: drawShape
  });
})(window.BOB);
