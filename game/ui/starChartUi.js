// starChartUi.js — the star chart: 24 systems, the routes, the rivals.
// The chart is the game's map and its planning table: every system a
// node, coloured by fog tier (pale for tier 1, coral-hot for tier 5),
// every route an edge, every beacon a gold lamp, every rival a coloured
// marker sitting on the system they are flying to. The current system is
// ringed in gold; the hovered system gets its name and datasheet line.
// The chart is where the player decides — so it shows the numbers that
// decide: fog tier, beacon doom, rival position.
(function registerStarChartUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function fogColor(tier) {
    return ['#7FE08A', '#B8D97A', '#F5B942', '#FF7B54', '#E4572E'][Math.max(0, Math.min(4, (tier || 1) - 1))];
  }

  function render(ctx, state, rect) {
    state = getState(state);
    if (!state) return;
    var r = rect || { x: 24, y: 84, w: 620, h: 520 };
    var systems = state.systems || [];
    var edges = (state.routeGraph && state.routeGraph.edges) || [];
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.88)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('STAR CHART — THE FOG-SHOAL NEBULA', r.x + 14, r.y + 26);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('NODE COLOUR = FOG TIER · GOLD RING = YOU · COLOURED DOT = RIVAL', r.x + 14, r.y + 44);

    function toChart(wx, wy) {
      return {
        x: r.x + 30 + ((wx + 1180) / 2360) * (r.w - 60),
        y: r.y + 64 + ((wy + 900) / 1800) * (r.h - 96)
      };
    }
    var byId = {};
    for (var i = 0; i < systems.length; i++) byId[systems[i].id] = systems[i];

    ctx.strokeStyle = 'rgba(242, 232, 213, 0.18)';
    ctx.lineWidth = 1;
    for (var e = 0; e < edges.length; e++) {
      var a = byId[edges[e].from] || byId[edges[e][0]];
      var b = byId[edges[e].to] || byId[edges[e][1]];
      if (!a || !b) continue;
      var pa = toChart(a.mapX, a.mapY);
      var pb = toChart(b.mapX, b.mapY);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
    var routes = (state.candidateRoutes || []);
    for (var c = 0; c < routes.length; c++) {
      var route = routes[c];
      var pts = route.path || route.systems || [];
      ctx.strokeStyle = c === (state.selectedRouteIndex || 0) ? '#F5B942' : 'rgba(245, 185, 66, 0.4)';
      ctx.lineWidth = c === (state.selectedRouteIndex || 0) ? 2.5 : 1.5;
      ctx.beginPath();
      for (var p = 0; p < pts.length; p++) {
        var sys = byId[pts[p]] || byId[pts[p].id];
        if (!sys) continue;
        var pp = toChart(sys.mapX, sys.mapY);
        if (p === 0) ctx.moveTo(pp.x, pp.y); else ctx.lineTo(pp.x, pp.y);
      }
      ctx.stroke();
    }
    // Labels are collected first and drawn after the pass below:
    // two tier-4 neighbours (shot 2: Brinegate / Widow's Lantern)
    // print ~14px apart and read as one doubled label otherwise.
    var labels = [];
    for (var s = 0; s < systems.length; s++) {
      var sys = systems[s];
      var pos = toChart(sys.mapX, sys.mapY);
      var tier = sys.currentFogTier || 1;
      var isCurrent = sys.id === state.currentSystemId;
      var isHovered = sys.id === state.hoveredSystemId;
      ctx.fillStyle = fogColor(tier);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isCurrent ? 9 : 6, 0, Math.PI * 2);
      ctx.fill();
      if (isCurrent) {
        ctx.strokeStyle = '#F5B942';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (isHovered) {
        ctx.strokeStyle = '#F2E8D5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 11, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (sys.beaconId) {
        ctx.fillStyle = '#FFE49E';
        ctx.beginPath();
        ctx.arc(pos.x + 9, pos.y - 9, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (isCurrent || isHovered || tier >= 4) {
        ctx.font = 'bold 12px system-ui, sans-serif';
        // The label goes right of the node — unless the node sits at
        // the panel's right edge, where it flips to the left, right
        // aligned. A name cut to "THE PA…" reads as a bug, not a label.
        var label = sys.name.toUpperCase();
        var rightEdge = r.x + r.w - 8;
        var labelW = ctx.measureText(label).width;
        var entry = { text: label, x: pos.x + 12, y: pos.y + 4, align: 'left', w: labelW };
        if (pos.x + 12 + labelW > rightEdge && pos.x - 12 - labelW > r.x + 8) {
          entry.x = pos.x - 12;
          entry.align = 'right';
        } else {
          var maxW = rightEdge - (pos.x + 12);
          while (entry.text.length > 2 && ctx.measureText(entry.text).width > maxW) {
            entry.text = entry.text.slice(0, -2);
          }
          if (entry.text.length < sys.name.length) entry.text = entry.text.slice(0, -1) + '…';
          entry.w = ctx.measureText(entry.text).width;
        }
        labels.push(entry);
      }
    }
    // Collision pass: each label is checked against EVERY label above
    // it, not just its neighbour in sorted order — the old adjacent-
    // only pass missed the shot-2 stack, because Cinder Shoal shares
    // Widow's Lantern's baseline and sorts between it and Brinegate.
    // A 12px label needs ~22px of baseline room: the old code printed
    // Widow's Lantern and Brinegate 14px apart, reading as one
    // doubled label. The lower label drops BELOW its node — the node
    // itself then sits between the two labels, and both stay legible.
    for (var pass = 0; pass < 4; pass++) {
      labels.sort(function (a, b) { return a.y - b.y; });
      var moved = false;
      for (var li = 0; li < labels.length; li++) {
        var below = labels[li];
        for (var ai = 0; ai < li; ai++) {
          var above = labels[ai];
          var aLeft = above.align === 'right' ? above.x - above.w : above.x;
          var bLeft = below.align === 'right' ? below.x - below.w : below.x;
          var hOverlap = aLeft < bLeft + below.w && bLeft < aLeft + above.w;
          if (hOverlap && below.y - above.y < 22 && below.y - above.y >= 0) {
            below.y = above.y + 22;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
    ctx.fillStyle = '#F2E8D5';
    ctx.font = 'bold 12px system-ui, sans-serif';
    for (var di = 0; di < labels.length; di++) {
      var lab = labels[di];
      ctx.textAlign = lab.align;
      ctx.fillText(lab.text, lab.x, lab.y);
    }
    ctx.textAlign = 'left';
    var rivals = (state.rivals && state.rivals.list) || [];
    for (var v = 0; v < rivals.length; v++) {
      var rival = rivals[v];
      var rsys = byId[rival.currentSystemId];
      if (!rsys) continue;
      var rp = toChart(rsys.mapX, rsys.mapY);
      ctx.fillStyle = rival.color || '#FF7B54';
      ctx.beginPath();
      ctx.arc(rp.x - 10, rp.y + 10, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(8, 20, 28, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    var hovered = state.hoveredSystemId ? byId[state.hoveredSystemId] : null;
    if (hovered && BOB.WorldDatasheets) {
      var sheet = BOB.WorldDatasheets.getDatasheet(hovered, state);
      ctx.fillStyle = 'rgba(8, 20, 28, 0.9)';
      ctx.beginPath();
      ctx.roundRect(r.x + 14, r.y + r.h - 74, r.w - 28, 60, 8);
      ctx.fill();
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(sheet.title.toUpperCase() + ' — ' + sheet.archetypeLabel.toUpperCase(), r.x + 26, r.y + r.h - 52);
      ctx.fillStyle = '#F2E8D5';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(sheet.lines[1] + ' · ' + sheet.lines[2], r.x + 26, r.y + r.h - 32);
    }
    ctx.restore();
  }

  BOB.register('StarChartUi', {
    render: render,
    fogColor: fogColor
  });
})(window.BOB);
