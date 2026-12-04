(function (BOB) {
  'use strict';

  function record(refitState, def, sol, bankedAfter) {
    refitState.history.push({
      id: def.id,
      name: def.name,
      line: def.line,
      tier: def.tier,
      price: def.price,
      sol: sol,
      bankedAfter: bankedAfter
    });
  }

  function totalSpent(refitState) {
    var sum = 0;
    for (var i = 0; i < refitState.history.length; i++) {
      sum += refitState.history[i].price;
    }
    return sum;
  }

  BOB.register('RefitHistory', {
    record: record,
    totalSpent: totalSpent
  });
})(window.BOB);
