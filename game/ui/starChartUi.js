(function (BOB) {
  'use strict';

  function mapToScreen(rect, mapX, mapY) {
    var padX = 38;
    var padY = 46;
    return {
      x: rect.x + padX + mapX * (rect.w - padX * 2),
      y: rect.y + padY + mapY * (rect.h - padY * 2 - 22)
    };
  }

  function render(ctx, state, rect) {
    BOB.UiTheme.drawGlassCard(ctx, rect.x, rect.y, rect.w, rect.h, {
      radius: 12,
      fill: 'rgba(10, 32, 38, 0.88)',
      stroke: 'rgba(245, 185, 66, 0.65)',
      lineWidth: 1.8
    });

    // Header
    ctx.save();
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#FFE49E';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('FOG-SHOAL STAR CHART — 24 SYSTEMS · 96 SITES · 6 BEACONS', rect.x + 16, rect.y + 22);

    // Clip map area
    ctx.save();
    BOB.UiTheme.roundRectPath(ctx, rect.x + 8, rect.y + 38, rect.w - 16, rect.h - 68, 8);
    ctx.clip();

    // Subtle map nebula wash
    var mg = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
    mg.addColorStop(0, 'rgba(38, 118, 120, 0.28)');
    mg.addColorStop(0.55, 'rgba(20, 70, 78, 0.34)');
    mg.addColorStop(1, 'rgba(130, 52, 42, 0.32)');
    ctx.fillStyle = mg;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Coral fog front sweep wave across outer right half of chart
    var frontX = rect.x + 36 + state.fogFront.frontRadius * (rect.w - 72);
    var fg = ctx.createLinearGradient(frontX - 40, rect.y, rect.x + rect.w, rect.y);
    fg.addColorStop(0, 'rgba(228, 87, 46, 0)');
    fg.addColorStop(0.28, 'rgba(228, 87, 46, 0.28)');
    fg.addColorStop(1, 'rgba(14, 52, 56, 0.56)');
    ctx.fillStyle = fg;
    ctx.fillRect(frontX - 40, rect.y + 38, rect.w, rect.h - 68);

    // Coral glowing front arc line
    ctx.strokeStyle = '#FF7B54';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(frontX, rect.y + 42);
    ctx.quadraticCurveTo(frontX - 28, rect.y + rect.h * 0.5, frontX + 12, rect.y + rect.h - 32);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw lane graph edges
    var sysById = Object.create(null);
    for (var s = 0; s < state.systems.length; s++) {
      sysById[state.systems[s].id] = state.systems[s];
    }

    ctx.strokeStyle = 'rgba(182, 224, 220, 0.22)';
    ctx.lineWidth = 1.2;
    var edges = state.routeGraph.edges;
    for (var e = 0; e < edges.length; e++) {
      var a = mapToScreen(rect, sysById[edges[e].from].mapX, sysById[edges[e].from].mapY);
      var b = mapToScreen(rect, sysById[edges[e].to].mapX, sysById[edges[e].to].mapY);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Highlight the 3 candidate routes A / B / C boldly!
    var routeColors = ['#5BE8A5', '#F5B942', '#FF7B54'];
    var curSys = sysById[state.currentSystemId];
    var curPt = mapToScreen(rect, curSys.mapX, curSys.mapY);

    for (var r = 0; r < state.candidateRoutes.length; r++) {
      var rt = state.candidateRoutes[r];
      var dest = sysById[rt.toSystemId];
      if (!dest) continue;
      var dp = mapToScreen(rect, dest.mapX, dest.mapY);
      ctx.strokeStyle = routeColors[r % 3];
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(curPt.x, curPt.y);
      ctx.lineTo(dp.x, dp.y);
      ctx.stroke();

      // Route badge (A / B / C) midpoint
      var mx = (curPt.x + dp.x) * 0.5;
      var my = (curPt.y + dp.y) * 0.5;
      ctx.fillStyle = '#0D2024';
      ctx.beginPath();
      ctx.arc(mx, my, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = routeColors[r % 3];
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.font = '900 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = routeColors[r % 3];
      ctx.textAlign = 'center';
      ctx.fillText(rt.routeKey, mx, my);
    }

    // Draw all 24 systems with fog-tier colors & click-to-jump support
    state.hoveredSystemId = null;
    var ptr = BOB.Input.pointer;

    for (var i = 0; i < state.systems.length; i++) {
      var sys = state.systems[i];
      var pt = mapToScreen(rect, sys.mapX, sys.mapY);
      var tierCfg = BOB.FogTiers.getTier(sys.currentFogTier);
      var isCurrent = sys.id === state.currentSystemId;
      var beacon = sys.beaconId ? BOB.BeaconState.getBeaconById(state, sys.beaconId) : null;
      var openSites = BOB.SiteState.countOpenInSystem(state, sys.id);
      var hover = BOB.Math2D.dist(ptr.x, ptr.y, pt.x, pt.y) <= 15;
      if (hover) state.hoveredSystemId = sys.id;

      // Register click target for direct system jump
      if (!isCurrent) {
        (function (targetId) {
          BOB.Input.registerRegion(
            'map-' + targetId,
            { x: pt.x - 14, y: pt.y - 14, w: 28, h: 28 },
            function () {
              BOB.BurnExecutor.executeJumpToSystem(state, targetId);
            }
          );
        })(sys.id);
      }

      // Fog tier colored ring
      ctx.fillStyle = tierCfg.mapColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isCurrent ? 10 : hover ? 9 : 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isCurrent ? '#FFFFFF' : '#0D2024';
      ctx.lineWidth = isCurrent ? 2.5 : 1.4;
      ctx.stroke();

      // Current ship halo
      if (isCurrent) {
        ctx.strokeStyle = '#FFE49E';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 15, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Beacon diamond crown (gold if lit, coral X if swallowed)
      if (beacon) {
        if (beacon.status === 'swallowed') {
          ctx.strokeStyle = '#E4572E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pt.x - 6, pt.y - 15);
          ctx.lineTo(pt.x + 6, pt.y - 5);
          ctx.moveTo(pt.x + 6, pt.y - 15);
          ctx.lineTo(pt.x - 6, pt.y - 5);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FFE49E';
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y - 17);
          ctx.lineTo(pt.x + 5, pt.y - 11);
          ctx.lineTo(pt.x, pt.y - 5);
          ctx.lineTo(pt.x - 5, pt.y - 11);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Clean non-overlapping name labels for key systems (beacons, current, Merrow, Hollow Star, route endpoints)
      var showLabel = isCurrent || !!beacon || sys.id === 'sys-08' || sys.id === 'sys-10' || hover;
      for (var cr = 0; cr < state.candidateRoutes.length; cr++) {
        if (state.candidateRoutes[cr].toSystemId === sys.id) showLabel = true;
      }
      if (showLabel) {
        ctx.font = isCurrent ? '800 11px "Segoe UI", system-ui, sans-serif' : '700 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isCurrent ? '#FFE49E' : '#F2E8D5';
        ctx.fillText(sys.name + ' (' + openSites + ')', pt.x, pt.y + 18);
      }
    }

    ctx.restore(); // end map clip

    // Legend footer strip inside star chart
    var ly = rect.y + rect.h - 15;
    var tiers = BOB.FogTiers.listTiers();
    var lx = rect.x + 16;
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    for (var t = 0; t < tiers.length; t++) {
      ctx.fillStyle = tiers[t].mapColor;
      ctx.beginPath();
      ctx.arc(lx + 5, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8DAC0';
      ctx.fillText('T' + tiers[t].tier + ' x' + tiers[t].findMult.toFixed(2), lx + 14, ly);
      lx += 82;
    }
    ctx.fillStyle = '#FFE49E';
    ctx.fillText('◆ Beacon', lx + 6, ly);

    ctx.restore();

    // Hover datasheet tooltip
    BOB.TooltipUi.renderSystemTooltip(ctx, state, rect);
  }

  BOB.register('StarChartUi', {
    render: render
  });
})(window.BOB);
