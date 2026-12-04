(function (BOB) {
  'use strict';

  function createTank(refits) {
    var bonus = refits && BOB.RefitEffects ? BOB.RefitEffects.getOilTankBonus(refits) : 0;
    var max = BOB.CONST.OIL_BASE_MAX + bonus;
    return {
      current: max,
      max: max,
      burnRate: BOB.CONST.OIL_BURN_PER_SEC,
      lowWarn: false,
      critical: false,
      empty: false
    };
  }

  function syncCapacity(tank, refits, grantDelta) {
    var bonus = BOB.RefitEffects ? BOB.RefitEffects.getOilTankBonus(refits) : 0;
    var newMax = BOB.CONST.OIL_BASE_MAX + bonus;
    var delta = Math.max(0, newMax - tank.max);
    tank.max = newMax;
    if (grantDelta && delta > 0) {
      tank.current = Math.min(tank.max, tank.current + delta);
    }
    syncFlags(tank);
  }

  function syncFlags(tank) {
    tank.current = BOB.Math2D.clamp(tank.current, 0, tank.max);
    tank.empty = tank.current <= 0.05;
    tank.critical = tank.current <= BOB.CONST.OIL_CRIT_WARN;
    tank.lowWarn = tank.current <= BOB.CONST.OIL_LOW_WARN;
  }

  function consumeOil(tank, amount, stats) {
    var spent = Math.min(tank.current, Math.max(0, amount));
    tank.current -= spent;
    if (stats) stats.oilSpent += spent;
    syncFlags(tank);
    return spent;
  }

  function addOil(tank, amount) {
    var before = tank.current;
    tank.current = Math.min(tank.max, tank.current + amount);
    syncFlags(tank);
    return tank.current - before;
  }

  BOB.register('OilTank', {
    createTank: createTank,
    syncCapacity: syncCapacity,
    syncFlags: syncFlags,
    consumeOil: consumeOil,
    addOil: addOil
  });
})(window.BOB);
