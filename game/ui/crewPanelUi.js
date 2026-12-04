// crewPanelUi.js — the crew panel: three people, three traits, one line each.
// In chart mode, next to the refit bay, the crew: name, role, trait, and
// whether the trait is live right now. A trait that is live is gold; a
// trait waiting for its moment is dim. The panel is small on purpose —
// the crew are not the game, they are the people the game happens to —
// but a player who knows ILEEN is afraid of the dark flies differently
// in fog tier 5, and that is the whole point of naming them.
(function registerCrewPanelUi(BOB) {
  function render(ctx, state, rect) {
    if (!ctx || typeof ctx.save !== 'function') return;
    var st = state || {};
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { st = BOB.Loop.getState() || st; } catch (err) { /* state fallback */ }
    }
    var r = rect || { x: 892, y: 470, w: 372, h: 150 };
    var crew = st.crew || { members: [] };
    var active = [];
    if (BOB.CrewTraits && typeof BOB.CrewTraits.activeTraits === 'function') {
      try { active = BOB.CrewTraits.activeTraits(st); } catch (err) { active = []; }
    }
    var activeIds = {};
    for (var a = 0; a < active.length; a++) activeIds[active[a].id] = active[a].line;
    ctx.save();
    var theme = BOB.UiTheme || null;
    if (theme && typeof theme.drawGlassCard === 'function') {
      try { theme.drawGlassCard(ctx, r.x, r.y, r.w, r.h, 10); } catch (err) { /* card fallback */ }
    } else {
      ctx.fillStyle = 'rgba(8, 24, 28, 0.85)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('CREW — 3 ABOARD THE PALE LANTERN', r.x + 12, r.y + 10);
    var members = crew.members || [];
    // Wide-and-short rect (chart mode, under the star chart): three
    // columns side by side, one member each. Tall rect: one row each.
    if (r.w >= 500 && r.h < 120) {
      var colW = (r.w - 24) / 3;
      for (var c = 0; c < members.length; c++) {
        var m = members[c];
        var live = !!activeIds[m.id];
        var cx = r.x + 12 + c * colW;
        ctx.fillStyle = live ? '#F5B942' : '#F2E8D5';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(m.name + ' · ' + m.role, cx, r.y + 34);
        ctx.fillStyle = live ? '#7FE08A' : '#8FA8A0';
        ctx.font = '12px sans-serif';
        ctx.fillText('"' + m.trait + '" — ' + (live ? 'ACTIVE NOW' : 'waiting'), cx, r.y + 52);
      }
      ctx.restore();
      return;
    }
    var y = r.y + 32;
    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      var live = !!activeIds[m.id];
      ctx.fillStyle = live ? '#F5B942' : '#F2E8D5';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(m.name + ' · ' + m.role, r.x + 12, y);
      ctx.fillStyle = live ? '#7FE08A' : '#8FA8A0';
      ctx.font = '12px sans-serif';
      var traitLine = '"' + m.trait + '" — ' + (live ? 'ACTIVE NOW' : 'waiting');
      ctx.fillText(traitLine, r.x + 12, y + 16);
      y += 38;
    }
    ctx.restore();
  }

  BOB.register('CrewPanelUi', {
    render: render
  });
})(window.BOB);
