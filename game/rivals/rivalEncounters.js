// rivalEncounters.js — when your run and a rival's run touch.
// Encounters are the moments the race becomes personal: a rival takes the
// site you were flying to; you harvest a site a rival was racing to; a
// rival strands on the same fog you just flew through. This module checks
// for those moments — on system entry, on harvest, on strand — and writes
// them into the encounter log the debrief and the discovery log read.
// Beating a rival to a site is a feat (BEAT THEM TO IT), counted here.
(function registerRivalEncounters(BOB) {
  function onEnterSystem(state, systemId) {
    if (!state.rivals || !state.rivals.list) return [];
    var found = [];
    for (var i = 0; i < state.rivals.list.length; i++) {
      var rival = state.rivals.list[i];
      if (rival.currentSystemId !== systemId) continue;
      var claimedHere = 0;
      if (state.sites) {
        for (var j = 0; j < state.sites.length; j++) {
          if (state.sites[j].systemId === systemId && state.sites[j].harvestedByRival === rival.id) claimedHere++;
        }
      }
      var text = rival.name + ' IS IN THIS SYSTEM';
      if (claimedHere > 0) text += ' — ALREADY TOOK ' + claimedHere + ' SITE' + (claimedHere > 1 ? 'S' : '') + ' HERE';
      text += '.';
      var encounter = { sol: (state.clock && state.clock.sol) || 1, rivalId: rival.id, kind: 'meet', text: text };
      state.rivals.encounters.push(encounter);
      found.push(encounter);
    }
    return found;
  }

  function onHarvest(state, site) {
    if (!state.rivals || !state.rivals.list || !site) return null;
    for (var i = 0; i < state.rivals.list.length; i++) {
      var rival = state.rivals.list[i];
      var route = BOB.RivalRoutes.routeFor(rival.id);
      var sol = (state.clock && state.clock.sol) || 1;
      var target = route[Math.min(route.length - 1, sol - 1)];
      if (target === site.systemId && site.tier >= 3) {
        state.rivals.beatToSiteCount = (state.rivals.beatToSiteCount || 0) + 1;
        var encounter = {
          sol: sol,
          rivalId: rival.id,
          kind: 'beat',
          text: 'YOU BEAT ' + rival.name + ' TO ' + site.name.toUpperCase() + ' — SHE WAS FLYING HERE FOR IT.'
        };
        state.rivals.encounters.push(encounter);
        return encounter;
      }
    }
    return null;
  }

  function onStrand(state) {
    if (!state.rivals || !state.rivals.list) return null;
    var sol = (state.clock && state.clock.sol) || 1;
    for (var i = 0; i < state.rivals.list.length; i++) {
      var rival = state.rivals.list[i];
      if (rival.currentSystemId === state.currentSystemId && rival.strands > 0) {
        return {
          sol: sol,
          rivalId: rival.id,
          kind: 'shared-fog',
          text: rival.name + ' STRANDED IN THIS SAME FOG — THE FOG DOES NOT PLAY FAVOURITES.'
        };
      }
    }
    return null;
  }

  function recentEncounters(state, count) {
    var list = (state.rivals && state.rivals.encounters) || [];
    return list.slice(Math.max(0, list.length - (count || 3)));
  }

  BOB.register('RivalEncounters', {
    onEnterSystem: onEnterSystem,
    onHarvest: onHarvest,
    onStrand: onStrand,
    recentEncounters: recentEncounters
  });
})(window.BOB);
