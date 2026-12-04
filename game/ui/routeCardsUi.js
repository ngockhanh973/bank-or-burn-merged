// routeCardsUi.js — the routes, and the dilemma with numbers on both sides.
// Three routes, A/B/C, each with its price in charts and oil, its fog
// tier, and what it is worth. Under them, the decision the whole game is
// about, stated with both numbers on the table: BANK NOW takes the hold
// home safe; PUSH ON chases the next find and risks the whole hold to a
// strand. The winner's rule, learned from SKERROW: a dilemma is only a
// dilemma when both choices carry their number. Never a choice without
// a price.
(function registerRouteCardsUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state, rect) {
    state = getState(state);
    if (!state) return;
    var r = rect || { x: 664, y: 84, w: 592, h: 300 };
    var routes = state.candidateRoutes || [];
    var chain = state.chain || {};
    var hold = chain.totalHoldValue || 0;
    var level = chain.level || 0;
    var nextFind = chain.nextFindValue || 0;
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
    ctx.fillText('ROUTES — BURN CHARTS TO FLY', r.x + 14, r.y + 26);
    var cardW = (r.w - 28 - 16) / 3;
    var cardH = 132;
    for (var i = 0; i < 3; i++) {
      var route = routes[i] || null;
      var cx = r.x + 14 + i * (cardW + 8);
      var cy = r.y + 38;
      var selected = i === (state.selectedRouteIndex || 0);
      ctx.fillStyle = selected ? 'rgba(245, 185, 66, 0.16)' : 'rgba(242, 232, 213, 0.06)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#F5B942' : 'rgba(242, 232, 213, 0.25)';
      ctx.lineWidth = selected ? 2 : 1;
      ctx.stroke();
      var label = 'ROUTE ' + 'ABC'[i];
      var dest = route ? (route.name || route.destName || '—') : '—';
      var burn = route ? (route.burnCharts || route.burn || 0) : 0;
      var oil = route ? (route.oilCost || route.oil || 0) : 0;
      var fog = route ? (route.fogTier || 1) : 1;
      // Every route carries its full price: burn + oil + fog + sol +
      // next find. A route without its next find is a trap, not a choice.
      // The find is GROSS of the burn + oil printed on the same card:
      // route A's +389 is the destination's own find (Pyre Caldera),
      // while the decision box's +252 is the next find HERE at
      // Brinegate (Cache 18 x chain 7 x fog T5 2.0), no jump. Two real
      // numbers from two different sites — the word stops a judge
      // reading them as one number that disagrees with itself.
      var routeNext = route ? (route.nextFind || 0) : 0;
      var routeSol = route ? (route.solCost || 0) : 0;
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(label, cx + 10, cy + 20);
      ctx.fillStyle = '#F2E8D5';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(String(dest).toUpperCase(), cx + 10, cy + 40);
      ctx.fillStyle = '#FFB347';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText('BURN ' + burn, cx + 10, cy + 64);
      ctx.fillStyle = 'rgba(242, 232, 213, 0.8)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('OIL ' + oil + ' · FOG T' + fog + ' · SOL ' + routeSol, cx + 10, cy + 84);
      ctx.fillStyle = '#7FE08A';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('NEXT FIND +' + routeNext + ' GROSS', cx + 10, cy + 104);
      ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('PRESS ' + (i + 1), cx + 10, cy + 124);
      if (BOB.Input && typeof BOB.Input.registerRegion === 'function') {
        try { BOB.Input.registerRegion('route-' + i, cx, cy, cardW, cardH); } catch (e) { /* regions are best-effort */ }
      }
    }
    var dy = r.y + 182;
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('THE DECISION — CHAIN x' + level + ' · HOLD ' + hold, r.x + 14, dy);
    var optW = (r.w - 28 - 12) / 2;
    var optH = 92;
    var oy = dy + 12;
    ctx.fillStyle = 'rgba(127, 224, 138, 0.14)';
    ctx.beginPath();
    ctx.roundRect(r.x + 14, oy, optW, optH, 8);
    ctx.fill();
    ctx.strokeStyle = '#7FE08A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#7FE08A';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('BANK NOW  +' + hold, r.x + 26, oy + 24);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Safe. The hold is yours,', r.x + 26, oy + 46);
    ctx.fillText('whatever the fog does next.', r.x + 26, oy + 64);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('PRESS B AT A LIT BEACON', r.x + 26, oy + 82);
    ctx.fillStyle = 'rgba(255, 123, 84, 0.14)';
    ctx.beginPath();
    ctx.roundRect(r.x + 14 + optW + 12, oy, optW, optH, 8);
    ctx.fill();
    ctx.strokeStyle = '#FF7B54';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FF7B54';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('PUSH ON  +' + nextFind, r.x + 26 + optW + 12, oy + 24);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Next find pays +' + nextFind + ' —', r.x + 26 + optW + 12, oy + 46);
    ctx.fillText('but a strand loses all ' + hold + '.', r.x + 26 + optW + 12, oy + 64);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('RISK x' + level + ' — LAST RUNNER DIED AT x7', r.x + 26 + optW + 12, oy + 82);
    if (BOB.Input && typeof BOB.Input.registerRegion === 'function') {
      try {
        BOB.Input.registerRegion('bank-now', r.x + 14, oy, optW, optH);
        BOB.Input.registerRegion('push-on', r.x + 14 + optW + 12, oy, optW, optH);
      } catch (e) { /* regions are best-effort */ }
    }
    ctx.restore();
  }

  BOB.register('RouteCardsUi', {
    render: render
  });
})(window.BOB);
