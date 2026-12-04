(function (BOB) {
  'use strict';

  function createChainState() {
    return {
      level: BOB.CONST.CHAIN_MIN,
      maxLevelReached: 1,
      hold: [], // Array of { id, name, systemName, kindTier, base, value, chainAtFind, fogTier, sol }
      holdCapacity: BOB.CONST.HOLD_CAPACITY,
      totalHoldValue: 0,
      pulseGlow: 0,
      lastFindValue: 0,
      consecutiveHighFinds: 0
    };
  }

  function recomputeHoldValue(chain) {
    var sum = 0;
    for (var i = 0; i < chain.hold.length; i++) {
      sum += chain.hold[i].value;
    }
    chain.totalHoldValue = Math.round(sum);
    return chain.totalHoldValue;
  }

  function addFindToChain(chain, record) {
    if (chain.hold.length >= chain.holdCapacity) {
      // Replace lowest-value chart if new find is worth more
      var minIdx = 0;
      for (var i = 1; i < chain.hold.length; i++) {
        if (chain.hold[i].value < chain.hold[minIdx].value) {
          minIdx = i;
        }
      }
      if (record.value > chain.hold[minIdx].value) {
        chain.hold[minIdx] = record;
      }
    } else {
      chain.hold.push(record);
    }

    chain.lastFindValue = record.value;
    chain.level = Math.min(BOB.CONST.CHAIN_MAX, chain.level + 1);
    if (chain.level > chain.maxLevelReached) {
      chain.maxLevelReached = chain.level;
    }
    if (chain.level >= 6) {
      chain.consecutiveHighFinds += 1;
    }
    chain.pulseGlow = 1.0;
    recomputeHoldValue(chain);
    return chain.level;
  }

  function resetChain(chain) {
    var lostValue = chain.totalHoldValue;
    var prevLevel = chain.level;
    var lostCount = chain.hold.length;
    chain.hold.length = 0;
    chain.totalHoldValue = 0;
    chain.level = BOB.CONST.CHAIN_MIN;
    chain.pulseGlow = 0;
    chain.consecutiveHighFinds = 0;
    return {
      lostValue: lostValue,
      prevLevel: prevLevel,
      lostCount: lostCount
    };
  }

  BOB.register('ChainState', {
    createChainState: createChainState,
    recomputeHoldValue: recomputeHoldValue,
    addFindToChain: addFindToChain,
    resetChain: resetChain
  });
})(window.BOB);
