// chainHold.js — the hold: what is in it, what it is worth, what it costs to burn.
// The hold is the chain made physical: up to ten finds, each with its
// value, in the order they were found. A "chart" is one find — burning a
// jump removes 1/2/3 FINDS from the hold, the lowest-value ones first,
// because a gambler spends the small money first (audited 951c6e8f: the
// route card says "Spends 1 lowest chart(s) from hold to warp", and the
// audited run's hold went 387 -> 369 on a 1-chart burn — exactly the
// lowest find, 18). The chain LEVEL does not fall when finds burn: the
// level is what you earned, the hold is what you still carry. The hold's
// value is always the sum of its finds; nothing else ever writes to it.
(function registerChainHold(BOB) {
  function holdValue(chain) {
    if (!chain) return 0;
    return BOB.ChainState.recomputeHoldValue(chain);
  }

  function isFull(chain) {
    if (!chain) return false;
    return (chain.hold || []).length >= (chain.holdCapacity || 10);
  }

  function addToHold(chain, find) {
    return BOB.ChainState.addFindToChain(chain, find);
  }

  function burnFromHold(chain, charts) {
    if (!chain || !chain.hold) return { burned: 0, removed: [], count: 0, shortfall: charts || 0 };
    var need = charts || 0;
    var removed = [];
    var burned = 0;
    // Lowest first: sort a working copy by value, remove from the front.
    var sorted = chain.hold.slice().sort(function (a, b) { return (a.value || 0) - (b.value || 0); });
    while (need > 0 && sorted.length > 0) {
      var lowest = sorted.shift();
      var index = chain.hold.indexOf(lowest);
      if (index >= 0) chain.hold.splice(index, 1);
      burned += lowest.value || 0;
      removed.push(lowest);
      need--;
    }
    BOB.ChainState.recomputeHoldValue(chain);
    return { burned: burned, removed: removed, count: removed.length, shortfall: need };
  }

  function describeHold(chain) {
    if (!chain) return 'HOLD EMPTY';
    var hold = chain.hold || [];
    if (!hold.length) return 'HOLD EMPTY';
    var parts = [];
    for (var i = 0; i < hold.length; i++) {
      parts.push((hold[i].kindName || hold[i].kindId || 'FIND') + ' +' + (hold[i].value || 0));
    }
    return 'HOLD x' + (chain.level || 0) + ' — ' + hold.length + ' FINDS, ' + (chain.totalHoldValue || 0) + ' CHARTS: ' + parts.join(', ');
  }

  BOB.register('ChainHold', {
    holdValue: holdValue,
    isFull: isFull,
    addToHold: addToHold,
    burnFromHold: burnFromHold,
    describeHold: describeHold
  });
})(window.BOB);
