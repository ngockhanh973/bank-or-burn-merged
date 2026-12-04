// rivalForecast.js — the rival, in the forecast: how far ahead are they?
// The forecast does not just say what the fog does — it says what the
// race looks like. The leader's banked total, the system they banked it
// in, and how many sols ahead of you that is (a sol is worth about 240
// banked, the design net per loop). "RIVAL BANKED 120 AT BRINEGATE —
// 2 SOLS AHEAD OF YOU" is a deadline with a name on it; "YOU LEAD
// VEX BY 86" is a lead to protect. Either way, it is a number, not a vibe.
(function registerRivalForecast(BOB) {
  var SOL_WORTH = 240;

  function leader(state) {
    var list = (state.rivals && state.rivals.list) || [];
    var best = null;
    for (var i = 0; i < list.length; i++) {
      if (!best || (list[i].banked || 0) > (best.banked || 0)) best = list[i];
    }
    return best;
  }

  function lastBankPlace(state, rival) {
    var entries = (rival && rival.ledger) || [];
    for (var i = entries.length - 1; i >= 0; i--) {
      if ((entries[i].amount || 0) > 0) {
        var systemId = entries[i].systemId;
        if (state.systems) {
          for (var j = 0; j < state.systems.length; j++) {
            if (state.systems[j].id === systemId) return state.systems[j].name.toUpperCase();
          }
        }
        return systemId ? systemId.toUpperCase() : 'A BEACON';
      }
    }
    return 'A BEACON';
  }

  function forecastLine(state) {
    var playerBanked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    var lead = leader(state);
    if (!lead) return null;
    var rivalBanked = lead.banked || 0;
    var place = lastBankPlace(state, lead);
    if (rivalBanked > playerBanked) {
      var solsAhead = Math.max(1, Math.round((rivalBanked - playerBanked) / SOL_WORTH));
      return {
        kind: 'behind',
        rivalId: lead.id,
        rivalName: lead.name,
        rivalBanked: rivalBanked,
        playerBanked: playerBanked,
        gap: rivalBanked - playerBanked,
        solsAhead: solsAhead,
        line: lead.name + ' BANKED ' + rivalBanked + ' AT ' + place + ' — ' + solsAhead + ' SOL' + (solsAhead > 1 ? 'S' : '') + ' AHEAD OF YOU'
      };
    }
    var gap = playerBanked - rivalBanked;
    return {
      kind: 'ahead',
      rivalId: lead.id,
      rivalName: lead.name,
      rivalBanked: rivalBanked,
      playerBanked: playerBanked,
      gap: gap,
      solsAhead: 0,
      line: 'YOU LEAD ' + lead.name + ' BY ' + gap + ' — BANK IT BEFORE THEY CATCH UP'
    };
  }

  function standingsLine(state) {
    var playerBanked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    var list = (state.rivals && state.rivals.list) || [];
    return 'YOU ' + playerBanked + ' vs ' + list.map(function (r) { return r.name.split(' ')[0] + ' ' + (r.banked || 0); }).join(' · ');
  }

  BOB.register('RivalForecast', {
    forecastLine: forecastLine,
    standingsLine: standingsLine,
    leader: leader
  });
})(window.BOB);
