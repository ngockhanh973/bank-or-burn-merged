// tooltipUi.js — the tooltip: one system's story, where the cursor is.
// Hover a system on the chart and the tooltip shows its datasheet: the
// archetype, the fog tier and what it pays, the known find, the beacon
// if it has one. Hover a site and it shows the kind, the tier and the
// base value. One card, dark glass, gold title — the same card everywhere,
// so the player learns to trust it.
(function registerTooltipUi(BOB) {
  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state) {
    state = getState(state);
    if (!state) return;
    if (state.mode !== 'chart') return;
    var hoveredId = state.hoveredSystemId;
    var pointer = (BOB.Input && BOB.Input.pointer) || null;
    if (!hoveredId || !pointer) return;
    var system = null;
    var systems = state.systems || [];
    for (var i = 0; i < systems.length; i++) {
      if (systems[i].id === hoveredId) system = systems[i];
    }
    if (!system || !BOB.WorldDatasheets) return;
    var sheet = BOB.WorldDatasheets.getDatasheet(system, state);
    var x = Math.min(1280 - 340, (pointer.x || 640) + 16);
    var y = Math.min(720 - 130, (pointer.y || 360) + 16);
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x, y, 320, 116, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(sheet.title.toUpperCase(), x + 12, y + 24);
    ctx.fillStyle = '#F2E8D5';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(sheet.archetypeLabel + ' · Fog tier ' + sheet.fogTier + ' (x' + sheet.fogMult.toFixed(2) + ')', x + 12, y + 46);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.8)';
    ctx.fillText(sheet.knownFind, x + 12, y + 66);
    ctx.fillText('Sites open: ' + sheet.sitesOpen + ' of 4' + (sheet.beaconName ? ' · Beacon ' + sheet.beaconName : ' · No beacon'), x + 12, y + 86);
    ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Click to set course — burn shown on the route card', x + 12, y + 104);
    ctx.restore();
  }

  BOB.register('TooltipUi', {
    render: render
  });
})(window.BOB);
