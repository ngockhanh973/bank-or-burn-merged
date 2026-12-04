// refitVisuals.js — what a refit LOOKS like, on the ship and in the shop.
// Every refit changes the ship visibly, so a docked ship tells its own
// story at a glance: bigger thruster cones for the engine line, extra tank
// pods for the tank line, a wider sensor ring for the scanner line, heavier
// plate seams for the hull line. The shop uses the same glyphs, so the
// thing you buy is the thing you see bolted on.
(function registerRefitVisuals(BOB) {
  var LINE_STYLE = {
    engine: { color: '#FFB347', glyph: 'THR', label: 'ENGINE' },
    tank: { color: '#4EA8A2', glyph: 'TNK', label: 'TANK' },
    scanner: { color: '#7FE08A', glyph: 'SCN', label: 'SCANNER' },
    hull: { color: '#C9A86A', glyph: 'HUL', label: 'HULL' }
  };

  function visualFor(refit) {
    var style = LINE_STYLE[refit.line] || LINE_STYLE.engine;
    var tier = refit.tier || 1;
    return {
      refitId: refit.id,
      line: refit.line,
      tier: tier,
      color: style.color,
      glyph: style.glyph,
      label: style.label + ' T' + tier,
      pips: tier,
      shipPart: shipPartFor(refit),
      shopLine: refit.name + ' — ' + refit.desc
    };
  }

  function shipPartFor(refit) {
    if (refit.line === 'engine') {
      return {
        part: 'thruster',
        coneLength: 10 + refit.tier * 6,
        glowRadius: 14 + refit.tier * 8,
        color: '#FFB347',
        text: 'thruster cones x' + refit.tier
      };
    }
    if (refit.line === 'tank') {
      return {
        part: 'tankPod',
        pods: refit.tier,
        podRadius: 6 + refit.tier * 2,
        color: '#4EA8A2',
        text: 'tank pods x' + refit.tier
      };
    }
    if (refit.line === 'scanner') {
      return {
        part: 'sensorRing',
        ringRadius: 52 + refit.tier * 10,
        arcWidth: 2 + refit.tier,
        color: '#7FE08A',
        text: 'sensor ring T' + refit.tier
      };
    }
    return {
      part: 'hullPlate',
      seams: refit.tier * 2,
      plateColor: '#C9A86A',
      color: '#C9A86A',
      text: 'hull plates x' + (refit.tier * 2)
    };
  }

  function installedVisuals(state) {
    var installed = (state.refits && state.refits.installedIds) || [];
    var out = [];
    for (var i = 0; i < installed.length; i++) {
      var refit = BOB.RefitCatalog.getById(installed[i]);
      if (refit) out.push(visualFor(refit));
    }
    return out;
  }

  function tierPips(tier, max) {
    var out = '';
    for (var i = 0; i < max; i++) out += i < tier ? '●' : '○';
    return out;
  }

  BOB.register('RefitVisuals', {
    visualFor: visualFor,
    shipPartFor: shipPartFor,
    installedVisuals: installedVisuals,
    tierPips: tierPips,
    LINE_STYLE: LINE_STYLE
  });
})(window.BOB);
