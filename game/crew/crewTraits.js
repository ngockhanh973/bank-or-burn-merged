// crewTraits.js — what the traits DO: one accessor per effect.
// A trait is a name until it touches a system. This module is where
// the touching happens, in exactly four places — the only four places
// a trait is allowed to change a number:
//   Navigator "Fears the Dark": finds pay +25% in fog tiers 1–2, and
//     the scan is 1.5x slower in tiers 4–5.
//   Engineer "Light Sleeper": thrust burns 15% less oil while the
//     chain is x5 or higher.
//   Scanner "Night Owl": scan radius +50% on the last sol.
// Every consumer — the collector, the tank, the ping — calls these
// accessors instead of re-implementing the trait, so a trait can never
// be +25% in one place and +20% in another.
(function registerCrewTraits(BOB) {
  function hasMember(state, id) {
    var members = (state.crew && state.crew.members) || [];
    for (var i = 0; i < members.length; i++) {
      if (members[i].id === id) return true;
    }
    return false;
  }

  function currentFogTier(state) {
    if (!state.systems || !state.currentSystemId) return 1;
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === state.currentSystemId) return state.systems[i].currentFogTier || 1;
    }
    return 1;
  }

  function findBonus(state, fogTier) {
    var tier = typeof fogTier === 'number' ? fogTier : currentFogTier(state);
    if (tier <= 2 && hasMember(state, 'navigator')) return 1.25;
    return 1;
  }

  function oilBurnMult(state) {
    var chain = state.chain || {};
    if ((chain.level || 0) >= 5 && hasMember(state, 'engineer')) return 0.85;
    return 1;
  }

  function scanRadiusMult(state) {
    var sol = (state.clock && state.clock.sol) || 1;
    if (sol >= 6 && hasMember(state, 'scanner')) return 1.5;
    return 1;
  }

  function scanCooldownMult(state, fogTier) {
    var tier = typeof fogTier === 'number' ? fogTier : currentFogTier(state);
    if (tier >= 4 && hasMember(state, 'navigator')) return 1.5;
    return 1;
  }

  function activeTraits(state) {
    var out = [];
    var tier = currentFogTier(state);
    var sol = (state.clock && state.clock.sol) || 1;
    var chain = state.chain || {};
    if (tier <= 2 && hasMember(state, 'navigator')) {
      out.push({ id: 'navigator', line: 'ILEEN (NAVIGATOR): FINDS +25% IN FOG T1–T2 — ACTIVE NOW' });
    } else if (tier >= 4 && hasMember(state, 'navigator')) {
      out.push({ id: 'navigator', line: 'ILEEN (NAVIGATOR): SCAN 1.5x SLOWER IN FOG T4–T5 — ACTIVE NOW' });
    }
    if ((chain.level || 0) >= 5 && hasMember(state, 'engineer')) {
      out.push({ id: 'engineer', line: 'BRAM (ENGINEER): THRUST BURNS 15% LESS OIL AT CHAIN x5+ — ACTIVE NOW' });
    }
    if (sol >= 6 && hasMember(state, 'scanner')) {
      out.push({ id: 'scanner', line: 'YUKI (SCANNER): SCAN RADIUS +50% ON THE LAST SOL — ACTIVE NOW' });
    }
    return out;
  }

  BOB.register('CrewTraits', {
    hasMember: hasMember,
    findBonus: findBonus,
    oilBurnMult: oilBurnMult,
    scanRadiusMult: scanRadiusMult,
    scanCooldownMult: scanCooldownMult,
    activeTraits: activeTraits
  });
})(window.BOB);
