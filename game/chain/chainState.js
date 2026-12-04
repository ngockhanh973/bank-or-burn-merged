// chainState.js — the chain itself: level, hold, value.
// The chain is a list of finds, in order, with the level they were
// found at. The level is its own counter — it grows by one per find,
// capped at 8, and it does NOT fall when finds burn: the level is what
// you earned, the hold is what you still carry (a chain x6 with a
// 3-find hold is a real state, from the audited run). The ninth find
// still pays, but at x8, because nothing pays more. The hold value is
// the sum of the finds, recomputed from the list every time it changes,
// so the hold can never disagree with its finds. Adding a find is the
// only way the level grows; banking and stranding are the only ways it
// resets. The chain never multiplies twice: the hold value is already
// chain-multiplied at collection, and nothing downstream multiplies it
// again.
(function registerChainState(BOB) {
  function createChainState() {
    return {
      level: 0,
      maxLevelReached: 0,
      hold: [],
      holdCapacity: 10,
      totalHoldValue: 0,
      pulseGlow: 0,
      lastFindValue: 0,
      consecutiveHighFinds: 0,
      nextFindValue: 20,
      fogMult: 1
    };
  }

  function recomputeHoldValue(chain) {
    if (!chain) return 0;
    var total = 0;
    var hold = chain.hold || [];
    for (var i = 0; i < hold.length; i++) total += hold[i].value || 0;
    chain.totalHoldValue = total;
    return total;
  }

  function addFindToChain(chain, find) {
    if (!chain || !find) return null;
    var level = Math.min(8, (chain.level || 0) + 1);
    chain.level = level;
    chain.maxLevelReached = Math.max(chain.maxLevelReached || 0, level);
    var value = find.value || 0;
    var entry = {
      siteId: find.siteId || null,
      kindId: find.kindId || null,
      kindName: find.kindName || '',
      baseValue: find.baseValue || 0,
      value: value,
      chainLevel: level,
      fogTier: find.fogTier || 1,
      sol: find.sol || 1
    };
    chain.hold = chain.hold || [];
    if (chain.hold.length >= (chain.holdCapacity || 10)) chain.hold.shift();
    chain.hold.push(entry);
    chain.lastFindValue = value;
    chain.pulseGlow = 1;
    if (value >= 100) chain.consecutiveHighFinds = (chain.consecutiveHighFinds || 0) + 1;
    else chain.consecutiveHighFinds = 0;
    chain.fogMult = BOB.ChainMultiplier ? BOB.ChainMultiplier.getFogMult(find.fogTier || 1) : 1;
    chain.nextFindValue = BOB.ChainMultiplier ? BOB.ChainMultiplier.estimateNextFind(chain, find.fogTier || 1) : 20;
    recomputeHoldValue(chain);
    return entry;
  }

  function resetChain(chain) {
    if (!chain) return;
    chain.level = 0;
    chain.hold = [];
    chain.totalHoldValue = 0;
    chain.pulseGlow = 0;
    chain.lastFindValue = 0;
    chain.consecutiveHighFinds = 0;
    chain.nextFindValue = 20;
    chain.fogMult = 1;
  }

  BOB.register('ChainState', {
    createChainState: createChainState,
    recomputeHoldValue: recomputeHoldValue,
    addFindToChain: addFindToChain,
    resetChain: resetChain
  });
})(window.BOB);
