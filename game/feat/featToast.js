(function (BOB) {
  'use strict';

  function createToast() {
    return {
      queue: [],
      active: null,
      timer: 0
    };
  }

  function push(toast, featName, reward) {
    toast.queue.push({
      title: 'FEAT UNLOCKED: ' + featName,
      subtitle: '+' + reward + ' BANKED CHARTS'
    });
    if (!toast.active) {
      advanceQueue(toast);
    }
  }

  function advanceQueue(toast) {
    if (toast.queue.length === 0) {
      toast.active = null;
      toast.timer = 0;
      return;
    }
    toast.active = toast.queue.shift();
    toast.timer = 2.8;
  }

  function update(toast, dt) {
    if (!toast.active) return;
    toast.timer -= dt;
    if (toast.timer <= 0) {
      advanceQueue(toast);
    }
  }

  BOB.register('FeatToast', {
    createToast: createToast,
    push: push,
    update: update
  });
})(window.BOB);
