// rivalEngine.js — the three rival chart-runners.
// You are not alone in the shoal. Three other runners fly the same fog,
// chase the same sites, and bank at the same beacons — and the debrief
// ranks you against them. Each rival has a personality that is also a
// strategy: VEX banks early and never strands; IORI chains deep and
// strands spectacularly; SABLE flies the deep fog for double pay. Their
// numbers come from a seeded simulation, one loop per sol, so the same
// seed always produces the same rivals — the board is fair, and it is
// beatable: a steady player banks ~240 a loop, and the leading rival
// lands ~850–950 over six sols, so a 1,000+ run wins narrowly and a
// sloppy run loses. (Tuned 05/12 against the balance sim: the old
// loopBase 150/210/180 put the leader at ~1,400, unbeatable.)
(function registerRivalEngine(BOB) {
  var RIVAL_DEFS = [
    {
      id: 'vex',
      name: 'VEX MARLOWE',
      epithet: 'the Cautious',
      color: '#7FE08A',
      bankThreshold: 180,
      maxChain: 4,
      fogComfort: 3,
      strandChance: 0.06,
      loopBase: 110,
      desc: 'Banks early, never strands. Steady, beatable — if you push one more loop than she does.'
    },
    {
      id: 'iori',
      name: 'IORI KETT',
      epithet: 'the Gambler',
      color: '#FF7B54',
      bankThreshold: 420,
      maxChain: 8,
      fogComfort: 4,
      strandChance: 0.22,
      loopBase: 150,
      desc: 'Chains deep, strands spectacularly. When the gamble pays, nobody catches him. When it does not, the fog eats.'
    },
    {
      id: 'sable',
      name: 'SABLE QUILL',
      epithet: 'the Ghost',
      color: '#B8A8D8',
      bankThreshold: 260,
      maxChain: 6,
      fogComfort: 5,
      strandChance: 0.12,
      loopBase: 130,
      desc: 'Flies the deep fog for double pay. You rarely see her — you see what she took.'
    }
  ];

  function createRivals(state) {
    var rng = state.rng || null;
    var list = RIVAL_DEFS.map(function (def, index) {
      return {
        id: def.id,
        name: def.name,
        epithet: def.epithet,
        color: def.color,
        bankThreshold: def.bankThreshold,
        maxChain: def.maxChain,
        fogComfort: def.fogComfort,
        strandChance: def.strandChance,
        loopBase: def.loopBase,
        desc: def.desc,
        banked: 0,
        hold: 0,
        chain: 0,
        strands: 0,
        finds: 0,
        banks: 0,
        currentSystemId: ['sys-02', 'sys-03', 'sys-07'][index],
        routeIndex: index,
        perSol: [0, 0, 0, 0, 0, 0],
        alive: true
      };
    });
    return {
      list: list,
      beatToSiteCount: 0,
      playerRank: 1,
      encounters: [],
      claimedSiteIds: {}
    };
  }

  function advanceSol(state, sol) {
    if (!state.rivals || !state.rivals.list) return;
    for (var i = 0; i < state.rivals.list.length; i++) {
      var rival = state.rivals.list[i];
      if (!rival.alive) continue;
      if (BOB.RivalRunner && typeof BOB.RivalRunner.runRivalSol === 'function') {
        try { BOB.RivalRunner.runRivalSol(state, rival, sol, i); } catch (err) { /* rival step is best-effort */ }
      }
    }
    updatePlayerRank(state);
  }

  function updatePlayerRank(state) {
    var playerBanked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    var rank = 1;
    var list = state.rivals.list;
    for (var i = 0; i < list.length; i++) {
      if ((list[i].banked || 0) > playerBanked) rank++;
    }
    state.rivals.playerRank = rank;
    return rank;
  }

  function standings(state) {
    var playerBanked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : (state.banked || 0);
    var board = [{ name: 'YOU', banked: playerBanked, isPlayer: true, color: '#F5B942' }];
    var list = (state.rivals && state.rivals.list) || [];
    for (var i = 0; i < list.length; i++) {
      board.push({ name: list[i].name, banked: list[i].banked || 0, isPlayer: false, color: list[i].color, epithet: list[i].epithet });
    }
    board.sort(function (a, b) { return b.banked - a.banked; });
    for (var j = 0; j < board.length; j++) board[j].rank = j + 1;
    return board;
  }

  BOB.register('RivalEngine', {
    createRivals: createRivals,
    advanceSol: advanceSol,
    updatePlayerRank: updatePlayerRank,
    standings: standings,
    RIVAL_DEFS: RIVAL_DEFS
  });
})(window.BOB);
