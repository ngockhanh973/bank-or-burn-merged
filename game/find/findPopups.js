// findPopups.js — the +number, where the find happened.
// A find pays, and the pay shows: "+105" rising from the site in gold,
// fading over 1.2 seconds, drifting up as it fades. The popup is the
// game's applause — small, immediate, and gone before it can clutter
// the scene. Popups are visual only; the ledger holds the numbers.
(function registerFindPopups(BOB) {
  function add(state, site, value) {
    if (!state.findPopups) state.findPopups = { items: [] };
    var item = {
      x: (site && site.x) || (state.ship && state.ship.x) || 0,
      y: (site && site.y) || (state.ship && state.ship.y) || 0,
      value: value || 0,
      life: 1.2,
      maxLife: 1.2,
      text: '+' + (value || 0)
    };
    state.findPopups.items.push(item);
    if (state.findPopups.items.length > 12) state.findPopups.items.shift();
    return item;
  }

  function update(state, dt) {
    var items = (state.findPopups && state.findPopups.items) || [];
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    for (var i = items.length - 1; i >= 0; i--) {
      var item = items[i];
      item.life -= step;
      item.y -= 22 * step;
      if (item.life <= 0) items.splice(i, 1);
    }
    return items;
  }

  BOB.register('FindPopups', {
    add: add,
    update: update
  });
})(window.BOB);
