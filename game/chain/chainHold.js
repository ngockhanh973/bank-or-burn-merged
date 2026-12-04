// chainHold.js — the hold: what is in it, what it is worth, what it costs to burn.
// The hold is the chain made physical: up to ten finds, each with its
// value, in the order they were found. Burning a jump takes the oldest
// finds first — the cheap early links go before the fat late ones,
// because a gambler spends the small money first. The hold's value is
// always the sum of its finds; nothing else ever writes to it.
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
    if (!chain || !chain.hold) return { burned: 0, removed: [] };
    var need = charts || 0;
    var removed = [];
    var burned = 0;
    while (need > 0 && chain.hold.length > 0) {
      var oldest = chain.hold[0];
      if ((oldest.value || 0) <= need) {
        need -= oldest.value || 0;
        burned += oldest.value || 0;
        removed.push(chain.hold.shift());
      } else {
        oldest.value -= need;
        burned += need;
        need = 0;
      }
    }
    BOB.ChainState.recomputeHoldValue(chain);
    return { burned: burned, removed: removed, shortfall: need };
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
