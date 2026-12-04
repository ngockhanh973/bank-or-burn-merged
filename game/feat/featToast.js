// featToast.js — the toast: one feat at a time, in gold, with its number.
// When a feat unlocks, the game says so — a gold card that slides in
// for 3.5 seconds, "FEAT UNLOCKED: FIRST LIGHT — +25 BANKED", then
// slides out. Feats queue: if two unlock in the same second, the second
// waits its turn. The toast is the game's praise; it never stacks, and
// it never covers the ship.
(function registerFeatToast(BOB) {
  function queue(state, feat) {
    if (!state.featToast) state.featToast = { queue: [], active: null, timer: 0 };
    state.featToast.queue.push(feat);
    return state.featToast;
  }

  function update(state, dt) {
    var toast = state.featToast || { queue: [], active: null, timer: 0 };
    state.featToast = toast;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    if (!toast.active && toast.queue.length) {
      toast.active = toast.queue.shift();
      toast.timer = 3.5;
    }
    if (toast.active) {
      toast.timer -= step;
      if (toast.timer <= 0) toast.active = null;
    }
    return toast;
  }

  function line(toast) {
    if (!toast || !toast.active) return null;
    var f = toast.active;
    return 'FEAT UNLOCKED — ' + (f.name || f.code || '').toUpperCase() + ' +25 BANKED';
  }

  BOB.register('FeatToast', {
    queue: queue,
    update: update,
    line: line
  });
})(window.BOB);
