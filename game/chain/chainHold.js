(function (BOB) {
  'use strict';

  function countCharts(chain) {
    return chain.hold.length;
  }

  function hasChartsForBurn(chain, chartsNeeded) {
    return chain.hold.length >= chartsNeeded;
  }

  // Burning charts to jump spends the lowest-value charts in hold first (smart chart-runner choice)
  function burnChartsFromHold(chain, count) {
    if (chain.hold.length < count) {
      return { ok: false, burned: [], valueBurned: 0 };
    }

    var indices = [];
    for (var i = 0; i < chain.hold.length; i++) {
      indices.push(i);
    }
    indices.sort(function (a, b) {
      return chain.hold[a].value - chain.hold[b].value;
    });

    var toRemove = indices.slice(0, count).sort(function (a, b) {
      return b - a;
    });

    var burned = [];
    var valueBurned = 0;
    for (var r = 0; r < toRemove.length; r++) {
      var removed = chain.hold.splice(toRemove[r], 1)[0];
      burned.push(removed);
      valueBurned += removed.value;
    }

    BOB.ChainState.recomputeHoldValue(chain);
    return {
      ok: true,
      burned: burned,
      valueBurned: Math.round(valueBurned)
    };
  }

  function getHoldRatio(chain) {
    return chain.hold.length / Math.max(1, chain.holdCapacity);
  }

  BOB.register('ChainHold', {
    countCharts: countCharts,
    hasChartsForBurn: hasChartsForBurn,
    burnChartsFromHold: burnChartsFromHold,
    getHoldRatio: getHoldRatio
  });
})(window.BOB);
