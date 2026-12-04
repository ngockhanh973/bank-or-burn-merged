// rivalIntel.js — what you know about the rivals, and what to do with it.
// Intel is the board plus one line of reading per rival: who is ahead, by
// how much, what they do next, and whether you can catch them. The board
// is sorted by banked charts and recomputed from the same totals the
// debrief reads, so the star chart, the dock screen and the debrief can
// never disagree about who is winning.
(function registerRivalIntel(BOB) {
  function boardLines(state) {
    var board = BOB.RivalEngine.standings(state);
    var lines = [];
    for (var i = 0; i < board.length; i++) {
      var row = board[i];
      lines.push((row.rank || (i + 1)) + '. ' + row.name + ' — ' + row.banked + (row.isPlayer ? ' (YOU)' : ' · ' + (row.epithet || '')));
    }
    return lines;
  }

  function intelFor(state, rivalId) {
    var list = (state.rivals && state.rivals.list) || [];
    var rival = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === rivalId) rival = list[i];
    }
    if (!rival) return null;
    var playerBanked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    var diff = playerBanked - (rival.banked || 0);
    var verdict = diff >= 0
      ? 'YOU LEAD ' + rival.name + ' BY ' + diff + ' — KEEP BANKING, SHE DOES NOT STOP.'
      : rival.name + ' LEADS YOU BY ' + (-diff) + ' — ONE MORE LOOP PER SOL CATCHES HER.';
    if (rivalId === 'iori') {
      verdict = diff >= 0
        ? 'YOU LEAD IORI BY ' + diff + ' — HE WILL STRAND SOONER OR LATER. WAIT FOR IT.'
        : 'IORI LEADS BY ' + (-diff) + ' — HE CHAINS TO x8. BANK STEADY; HIS STRAND IS COMING.';
    }
    if (rivalId === 'sable') {
      verdict = diff >= 0
        ? 'YOU LEAD SABLE BY ' + diff + ' — SHE FLIES THE DEEP FOG. DO NOT FOLLOW HER THERE UNREADY.'
        : 'SABLE LEADS BY ' + (-diff) + ' — SHE IS IN THE DEEP FOG. THE PAY IS DOUBLE; SO IS THE BITE.';
    }
    return {
      rivalId: rival.id,
      name: rival.name,
      epithet: rival.epithet,
      banked: rival.banked || 0,
      strands: rival.strands || 0,
      finds: rival.finds || 0,
      banks: rival.banks || 0,
      currentSystemId: rival.currentSystemId,
      nextSystemId: BOB.RivalRoutes.rivalTargets(state, rival.id),
      diff: diff,
      verdict: verdict,
      line: rival.name + ' — ' + (rival.banked || 0) + ' BANKED · ' + (rival.strands || 0) + ' STRANDS · NOW IN ' + (rival.currentSystemId || '?')
    };
  }

  function allIntel(state) {
    var out = [];
    var list = (state.rivals && state.rivals.list) || [];
    for (var i = 0; i < list.length; i++) {
      var intel = intelFor(state, list[i].id);
      if (intel) out.push(intel);
    }
    return out;
  }

  function leaderLine(state) {
    var board = BOB.RivalEngine.standings(state);
    if (!board.length) return 'NO RIVALS IN THE SHOAL.';
    var leader = board[0];
    if (leader.isPlayer) return 'YOU LEAD THE BOARD — ' + leader.banked + ' BANKED. HOLD IT.';
    return leader.name + ' LEADS — ' + leader.banked + ' BANKED. YOU ARE ' + (leader.banked - (board.filter(function (r) { return r.isPlayer; })[0] || { banked: 0 }).banked) + ' BEHIND.';
  }

  BOB.register('RivalIntel', {
    boardLines: boardLines,
    intelFor: intelFor,
    allIntel: allIntel,
    leaderLine: leaderLine
  });
})(window.BOB);
