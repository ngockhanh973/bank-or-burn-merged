(function (BOB) {
  'use strict';

  function evaluateRisk(state) {
    var pressure = BOB.FogPressure.computePressure(state);
    var oilMargin = state.oil.current - BOB.OilTelemetry.estimateSafeOilMargin(state);
    var riskPct = Math.round(
      BOB.Math2D.clamp(pressure.index * 85 + (oilMargin < 10 ? 25 : 0), 5, 99)
    );

    return {
      riskPct: riskPct,
      oilMargin: Math.round(oilMargin),
      tier: riskPct >= 70 ? 'EXTREME' : riskPct >= 42 ? 'ELEVATED' : 'LOW'
    };
  }

  BOB.register('RiskMeter', {
    evaluateRisk: evaluateRisk
  });
})(window.BOB);
