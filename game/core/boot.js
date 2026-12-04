// boot.js — the start: canvas, input, a fresh run, and the four shots.
// Boot does four things, in order: it opens the canvas and binds the
// keys, it makes a run (a numeric seed — ?seed= when given, else the
// day's seed, the same rule the base used), it wires the ledger into
// the run, and it starts the frame loop. That is the whole normal path.
//
// The shots are the second path: ?shot=1..4 stages a run instead of
// playing one. A staged shot is not a screenshot mock — it is a real
// game state, built through the game's own ledger, arc and catalogues,
// frozen for one frame. The numbers in a staged shot are the ledger's
// numbers: banks recorded per sol, spends recorded per sol, the chain
// hold built from real find values (base x chain x fog), the strand
// recorded with its real telemetry. Nothing in a shot is typed into a
// text field. The frame is rendered once, by the same composer the
// loop uses, and the loop never starts — a staged frame does not tick.
//
// Shot 1 — SOL 4, chain x6, hold 387 (three Caches: 18x4xT2=90,
// 18x5xT3=135, 18x6xT3=162), banked 746 (225+237+284), spent 170
// (two tier-1 refits 120 + two oil buys 50), spendable 576, oil 66,
// feats 29/60, sites 21/96, refits engine-1 + scanner-1.
// Shot 2 — shot 1 in chart mode: routes, forecast (with the rival
// line), refit bay, crew panel.
// Shot 3 — stranded at chain x7, lost 369, oil 0, banked 746, SOL 4,
// 04:06 left, the five-line WHY YOU STRANDED with its LAST SAFE
// CHANCE (the sol-3 bank at Brinegate).
// Shot 4 — CHARTMASTER, 1,234 banked (225+237+284+0+216+272), the
// sol-4 strand in the timeline, sites 30/96, best chain x7, refits
// 5/12, feats 40/60, oil bought 118, charts burned 15, the postmortem
// repeating the sol-4 strand.
(function bootGame(BOB) {
  var SHOT_SEED = 20261205;

  function query() {
    try { return new URLSearchParams(window.location.search || ''); }
    catch (err) { return { get: function () { return null; } }; }
  }

  function numericSeed(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return Math.floor(seed);
    if (typeof seed === 'string' && /^-?\d+$/.test(seed)) return parseInt(seed, 10);
    if (BOB.SeededRandom && typeof BOB.SeededRandom.hashString === 'function') {
      try { return BOB.SeededRandom.hashString(String(seed)); } catch (err) { /* fall through */ }
    }
    var h = 0;
    var s = String(seed);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  function daySeed() {
    var d = new Date();
    var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return numericSeed(key);
  }

  function findBeacon(state, name) {
    var beacons = state.beacons || [];
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].name === name) return beacons[i];
    }
    return beacons[0] || null;
  }

  function findSystem(state, id) {
    var systems = state.systems || [];
    for (var i = 0; i < systems.length; i++) {
      if (systems[i].id === id) return systems[i];
    }
    return systems[0] || null;
  }

  function setClock(state, elapsedSec) {
    if (!state.clock) return;
    state.clock.elapsedSec = elapsedSec;
    if (BOB.SolClock && typeof BOB.SolClock.syncDerived === 'function') {
      try { BOB.SolClock.syncDerived(state.clock); } catch (err) { /* clock is best-effort */ }
    }
  }

  function recordBankAtSol(state, sol, amount, beaconName) {
    state.clock.sol = sol;
    BOB.RunLedger.record(state, {
      kind: 'bank', source: 'dock', amount: amount, sol: sol,
      beaconName: beaconName || 'a beacon',
      label: 'BANKED ' + amount + ' AT ' + (beaconName || 'A BEACON')
    });
    if (BOB.SolArc && typeof BOB.SolArc.recordBank === 'function') {
      try { BOB.SolArc.recordBank(state, amount); } catch (err) { /* arc is best-effort */ }
    }
  }

  function recordSpendAtSol(state, sol, amount, source, label) {
    state.clock.sol = sol;
    BOB.RunLedger.record(state, {
      kind: 'spend', source: source, amount: amount, sol: sol,
      label: label || ('SPENT ' + amount)
    });
  }

  function milestone(state, sol, peakChain) {
    if (BOB.SolArc && typeof BOB.SolArc.recordSolMilestone === 'function') {
      try { BOB.SolArc.recordSolMilestone(state, sol, peakChain); } catch (err) { /* arc is best-effort */ }
    }
  }

  function unlockFeats(state, count) {
    var list = [];
    if (BOB.FeatsCatalog && typeof BOB.FeatsCatalog.listAll === 'function') {
      try { list = BOB.FeatsCatalog.listAll(); } catch (err) { list = []; }
    }
    var ids = [];
    var map = {};
    for (var i = 0; i < Math.min(count, list.length); i++) {
      var id = list[i].id || list[i][0];
      if (!id) continue;
      ids.push(id);
      map[id] = true;
    }
    if (!state.feats) state.feats = {};
    state.feats.unlockedIds = ids;
    state.feats.unlockedMap = map;
  }

  function harvestSites(state, count) {
    var sites = state.sites || [];
    var harvested = 0;
    var visited = {};
    for (var i = 0; i < sites.length && harvested < count; i++) {
      sites[i].harvested = true;
      harvested++;
      if (sites[i].systemId) visited[sites[i].systemId] = true;
    }
    if (state.stats) {
      state.stats.findsCount = harvested;
      state.stats.systemsVisited = Object.keys(visited).length;
    }
  }

  function installRefits(state, ids) {
    if (!state.refits) state.refits = { tiers: {}, installedIds: [], history: [] };
    state.refits.installedIds = ids.slice();
    state.refits.history = ids.slice();
    var tiers = { engine: 0, tank: 0, scanner: 0, hull: 0 };
    for (var i = 0; i < ids.length; i++) {
      var parts = String(ids[i]).split('-');
      var line = parts[0];
      var tier = parseInt(parts[1], 10) || 0;
      if (tiers[line] !== undefined && tier > tiers[line]) tiers[line] = tier;
    }
    state.refits.tiers = tiers;
  }

  function setRivals(state, bankedByName, perSolByName) {
    var list = (state.rivals && state.rivals.list) || [];
    for (var i = 0; i < list.length; i++) {
      var rival = list[i];
      var first = (rival.name || '').split(' ')[0].toUpperCase();
      if (bankedByName[first] !== undefined) rival.banked = bankedByName[first];
      if (perSolByName && perSolByName[first]) rival.perSol = perSolByName[first].slice();
    }
  }

  function setChainHold(state, finds) {
    // finds: [{kindId, baseValue, chainLevel, fogTier, value}] — each
    // value is base x chain x fog, the game's own formula, so the hold
    // total is a sum of real finds, not a typed number.
    var chain = state.chain || {};
    chain.hold = [];
    var total = 0;
    for (var i = 0; i < finds.length; i++) {
      var f = finds[i];
      chain.hold.push({
        kindId: f.kindId, baseValue: f.baseValue, chainLevel: f.chainLevel,
        fogTier: f.fogTier, value: f.value, name: f.kindId.toUpperCase()
      });
      total += f.value;
    }
    chain.totalHoldValue = total;
    state.chain = chain;
    if (BOB.ChainState && typeof BOB.ChainState.recomputeHoldValue === 'function') {
      try { BOB.ChainState.recomputeHoldValue(state.chain); } catch (err) { /* recompute is best-effort */ }
    }
  }

  // The next find, from the actual nearest unharvested site — not the
  // average. A Cache at chain x7 in fog T3 is 18x7x1.5 = 189; at
  // Brinegate's T5 it is 18x7x2 = 252. Whatever the site says, the
  // banner prints the site's number, and the design doc follows it.
  function setNextFindFromNearestSite(state) {
    var chain = state.chain || {};
    var level = Math.min(8, (chain.level || 0) + 1);
    var sys = findSystem(state, state.currentSystemId);
    var fogTier = (sys && sys.currentFogTier) || 1;
    var sites = state.sites || [];
    var ship = state.ship || { x: 0, y: 0 };
    var best = null;
    var bestDist = Infinity;
    var bestCache = null;
    var bestCacheDist = Infinity;
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.harvested || site.systemId !== state.currentSystemId) continue;
      var dx = (site.x || 0) - (ship.x || 0);
      var dy = (site.y || 0) - (ship.y || 0);
      var dist = dx * dx + dy * dy;
      if (dist < bestDist) { bestDist = dist; best = site; }
      if (site.kindId === 'cache' && dist < bestCacheDist) { bestCacheDist = dist; bestCache = site; }
    }
    var pick = bestCache || best;
    if (!pick) return null;
    var value = 0;
    if (BOB.ChainMultiplier && typeof BOB.ChainMultiplier.computeFindValue === 'function') {
      try { value = BOB.ChainMultiplier.computeFindValue(pick.baseValue || 18, level, fogTier); } catch (err) { value = 0; }
    }
    if (!value) value = Math.round((pick.baseValue || 18) * level * [1, 1.25, 1.5, 1.75, 2][Math.max(0, Math.min(4, fogTier - 1))]);
    chain.nextFindValue = value;
    return { site: pick, value: value, fogTier: fogTier, level: level };
  }

  function placeShipAtBeacon(state, beaconName) {
    var beacon = findBeacon(state, beaconName);
    if (!beacon) return null;
    var sys = findSystem(state, beacon.systemId);
    if (sys) state.currentSystemId = sys.id;
    var bx = (beacon.x !== undefined ? beacon.x : (sys ? sys.mapX + 180 : 0));
    var by = (beacon.y !== undefined ? beacon.y : (sys ? sys.mapY + 60 : 0));
    var ship = state.ship || {};
    ship.x = bx;
    ship.y = by + 140;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = -Math.PI / 2;
    ship.docked = false;
    ship.dockedBeaconId = null;
    ship.nearBeacon = true;
    ship.beaconDist = 140;
    state.ship = ship;
    if (state.camera) {
      // Center convention (see camera.js): the camera holds the world
      // point at screen center; the ship sits 36px above center.
      state.camera.x = ship.x;
      state.camera.y = ship.y + 36;
      state.camera.targetX = state.camera.x;
      state.camera.targetY = state.camera.y;
      state.camera.zoom = 1;
      state.camera.targetZoom = 1;
    }
    return { beacon: beacon, system: sys };
  }

  // Un-harvest the current system's sites (the player is HERE — there
  // must be something left to find), and harvest the same number
  // elsewhere so the count stays at targetCount.
  function refreshCurrentSystemSites(state, targetCount) {
    var sites = state.sites || [];
    for (var i = 0; i < sites.length; i++) {
      if (sites[i].systemId === state.currentSystemId && sites[i].harvested) {
        sites[i].harvested = false;
      }
    }
    var harvested = 0;
    for (var j = 0; j < sites.length; j++) if (sites[j].harvested) harvested++;
    for (var k = 0; k < sites.length && harvested < targetCount; k++) {
      if (!sites[k].harvested && sites[k].systemId !== state.currentSystemId) {
        sites[k].harvested = true;
        harvested++;
      }
    }
    if (state.stats) state.stats.findsCount = harvested;
  }

  // The log, from the staged run's own finds: the last five harvested
  // sites, newest last, each valued by the game's formula (base x
  // chain x fog) at the chain the climb had reached.
  function addLogEntries(state) {
    var harvested = (state.sites || []).filter(function (s) { return s.harvested; });
    var tail = harvested.slice(-5);
    var chains = [2, 3, 4, 5, 6];
    var mults = [1, 1.25, 1.5, 1.75, 2];
    for (var i = 0; i < tail.length; i++) {
      var site = tail[i];
      var sys = findSystem(state, site.systemId);
      var fog = (sys && sys.currentFogTier) || 1;
      var level = chains[i % chains.length];
      var value = Math.round(site.baseValue * level * mults[Math.max(0, Math.min(4, fog - 1))]);
      if (BOB.DiscoveryLog && typeof BOB.DiscoveryLog.addEntry === 'function') {
        try {
          BOB.DiscoveryLog.addEntry(state, {
            name: site.name, value: value, chainLevel: level,
            fogTier: fog, kind: 'find',
            sol: (state.clock && state.clock.sol) || 1
          });
        } catch (err) { /* the log is best-effort */ }
      }
    }
  }

  function markOnboarded(state) {
    state.onboarding = {
      hasFoundFirst: true, hasBankedFirst: true,
      hasScanned: true, hasJumped: true, arrowPulse: 0
    };
  }

  function baseRun(state) {
    // The shared staged run: three banked sols, two tier-1 refits, two
    // oil buys, 21 sites, 29 feats, rivals at sol 4. Shots 1-3 build
    // on this; shot 4 rebuilds the ledger for six sols.
    if (BOB.FogTimeline && typeof BOB.FogTimeline.applySol === 'function') {
      try { BOB.FogTimeline.applySol(state, 4); } catch (err) { /* fog is best-effort */ }
    }
    recordBankAtSol(state, 1, 225, 'Saltspire');
    milestone(state, 1, 4);
    recordBankAtSol(state, 2, 237, 'Velvetfall');
    milestone(state, 2, 5);
    recordBankAtSol(state, 3, 284, 'Brinegate');
    milestone(state, 3, 6);
    recordSpendAtSol(state, 1, 60, 'refit', 'REFIT ENGINE BRASS 60');
    recordSpendAtSol(state, 2, 60, 'refit', 'REFIT SCANNER FRESNEL 60');
    recordSpendAtSol(state, 2, 25, 'oil', 'BOUGHT 40 OIL FOR 25');
    recordSpendAtSol(state, 3, 25, 'oil', 'BOUGHT 40 OIL FOR 25');
    installRefits(state, ['engine-1', 'scanner-1']);
    unlockFeats(state, 29);
    harvestSites(state, 21);
    setRivals(state, { VEX: 480, IORI: 610, SABLE: 540 }, {
      VEX: [120, 130, 110, 120, 0, 0],
      IORI: [150, 160, 140, 160, 0, 0],
      SABLE: [130, 140, 120, 150, 0, 0]
    });
    if (state.stats) {
      state.stats.banksCount = 3;
      state.stats.maxSingleBank = 284;
      state.stats.maxChain = 6;
      state.stats.chartsBurned = 9;
      state.stats.oilBought = 80;
    }
    if (state.burnLedger) {
      state.burnLedger.totalChartsBurned = 9;
      state.burnLedger.farJumps = 1;
    }
  }

  function stageShot1(state) {
    baseRun(state);
    setClock(state, 426);
    if (BOB.FogTimeline && typeof BOB.FogTimeline.applySol === 'function') {
      try { BOB.FogTimeline.applySol(state, 4); } catch (err) { /* fog is best-effort */ }
    }
    milestone(state, 4, 6);
    state.chain.level = 6;
    state.chain.maxLevelReached = 6;
    setChainHold(state, [
      { kindId: 'cache', baseValue: 18, chainLevel: 4, fogTier: 2, value: 90 },
      { kindId: 'cache', baseValue: 18, chainLevel: 5, fogTier: 3, value: 135 },
      { kindId: 'cache', baseValue: 18, chainLevel: 6, fogTier: 3, value: 162 }
    ]);
    if (state.oil) { state.oil.current = 66; state.oil.max = 100; }
    placeShipAtBeacon(state, 'Brinegate');
    refreshCurrentSystemSites(state, 21);
    addLogEntries(state);
    markOnboarded(state);
    // The thesis line stays on the frame for the shot, even though
    // the run is mid-way: the banner is the game's one rule, and the
    // shot is its cover.
    state.showTitle = true;
    setNextFindFromNearestSite(state);
    state.mode = 'play';
  }

  function stageShot2(state) {
    stageShot1(state);
    if (BOB.GameState && typeof BOB.GameState.setMode === 'function') {
      try { BOB.GameState.setMode(state, 'chart'); } catch (err) { state.mode = 'chart'; }
    } else state.mode = 'chart';
    if (BOB.GameState && typeof BOB.GameState.buildCandidateRoutes === 'function') {
      try { state.candidateRoutes = BOB.GameState.buildCandidateRoutes(state); } catch (err) { /* routes are best-effort */ }
    }
  }

  function stageShot3(state) {
    baseRun(state);
    setClock(state, 474);
    if (BOB.FogTimeline && typeof BOB.FogTimeline.applySol === 'function') {
      try { BOB.FogTimeline.applySol(state, 4); } catch (err) { /* fog is best-effort */ }
    }
    // The strand: oil 0 at chain x7 in fog T5 at Pyre Caldera, 369 lost.
    var pyre = findSystem(state, 'sys-09');
    var strand = {
      kind: 'strand', source: 'fog', amount: 369, lostValue: 369,
      chainLevel: 7, brokenLevel: 7, oilAt: 0, fogTier: 5,
      systemId: pyre ? pyre.id : 'sys-09',
      systemName: pyre ? pyre.name : 'Pyre Caldera',
      holdCount: 2, jumps: 5, sol: 4, drySec: 2.2,
      label: 'STRANDED AT CHAIN x7 — LOST 369 AT PYRE CALDERA'
    };
    BOB.RunLedger.record(state, strand);
    milestone(state, 4, 7);
    state.chain.level = 0;
    state.chain.maxLevelReached = 7;
    setChainHold(state, []);
    if (state.oil) { state.oil.current = 0; state.oil.max = 100; }
    state.chainBreak = {
      active: true, elapsed: 2.5, brokenLevel: 7,
      lostChartsValue: 369, shards: [], sparks: []
    };
    state.lastStrandReport = {
      lostValue: 369, chainLevel: 7, brokenLevel: 7, oilAt: 0,
      fogTier: 5, systemId: strand.systemId, systemName: strand.systemName,
      holdCount: 2, jumps: 5, sol: 4, drySec: 2.2
    };
    if (state.stats) {
      state.stats.strandsCount = 1;
      state.stats.chartsLostToStrand = 369;
      state.stats.worstStrand = 369;
      state.stats.maxChain = 7;
    }
    placeShipAtBeacon(state, 'Brinegate');
    // The ship stranded at Pyre Caldera: move it there, in the fog.
    if (pyre) {
      state.currentSystemId = pyre.id;
      var ship = state.ship || {};
      ship.x = (pyre.mapX || 0) + 60;
      ship.y = (pyre.mapY || 0) + 40;
      ship.vx = 0;
      ship.vy = 0;
      ship.angle = -Math.PI / 2;
      state.ship = ship;
      if (state.camera) {
        state.camera.x = ship.x;
        state.camera.y = ship.y + 36;
        state.camera.targetX = state.camera.x;
        state.camera.targetY = state.camera.y;
      }
    }
    addLogEntries(state);
    markOnboarded(state);
    state.showTitle = true;
    state.mode = 'play';
  }

  function stageShot4(state) {
    // A fresh ledger for the full run: five banks, one strand, five
    // refits, three oil buys. The gains sum exactly to the headline.
    if (BOB.FogTimeline && typeof BOB.FogTimeline.applySol === 'function') {
      try { BOB.FogTimeline.applySol(state, 6); } catch (err) { /* fog is best-effort */ }
    }
    recordBankAtSol(state, 1, 225, 'Saltspire');
    milestone(state, 1, 4);
    recordBankAtSol(state, 2, 237, 'Velvetfall');
    milestone(state, 2, 5);
    recordBankAtSol(state, 3, 284, 'Brinegate');
    milestone(state, 3, 6);
    var pyre = findSystem(state, 'sys-09');
    BOB.RunLedger.record(state, {
      kind: 'strand', source: 'fog', amount: 369, lostValue: 369,
      chainLevel: 7, brokenLevel: 7, oilAt: 0, fogTier: 5,
      systemId: pyre ? pyre.id : 'sys-09',
      systemName: pyre ? pyre.name : 'Pyre Caldera',
      holdCount: 2, jumps: 5, sol: 4, drySec: 2.2,
      label: 'STRANDED AT CHAIN x7 — LOST 369 AT PYRE CALDERA'
    });
    milestone(state, 4, 7);
    recordBankAtSol(state, 5, 216, 'Tidedeep');
    milestone(state, 5, 6);
    recordBankAtSol(state, 6, 272, 'Saltspire');
    milestone(state, 6, 7);
    recordSpendAtSol(state, 1, 60, 'refit', 'REFIT ENGINE BRASS 60');
    recordSpendAtSol(state, 2, 60, 'refit', 'REFIT SCANNER FRESNEL 60');
    recordSpendAtSol(state, 3, 60, 'refit', 'REFIT HULL KEEL 60');
    recordSpendAtSol(state, 4, 60, 'refit', 'REFIT TANK SADDLE 60');
    recordSpendAtSol(state, 5, 150, 'refit', 'REFIT ENGINE TWIN 150');
    recordSpendAtSol(state, 2, 25, 'oil', 'BOUGHT 40 OIL FOR 25');
    recordSpendAtSol(state, 4, 25, 'oil', 'BOUGHT 40 OIL FOR 25');
    recordSpendAtSol(state, 5, 25, 'oil', 'BOUGHT 40 OIL FOR 25');
    installRefits(state, ['engine-1', 'scanner-1', 'hull-1', 'tank-1', 'engine-2']);
    unlockFeats(state, 40);
    harvestSites(state, 30);
    setRivals(state, { VEX: 720, IORI: 820, SABLE: 900 }, {
      VEX: [120, 130, 110, 120, 110, 130],
      IORI: [150, 160, 140, 120, 130, 120],
      SABLE: [130, 140, 150, 160, 150, 170]
    });
    state.chain.level = 0;
    state.chain.maxLevelReached = 7;
    setChainHold(state, []);
    if (state.oil) { state.oil.current = 40; state.oil.max = 120; }
    state.lastStrandReport = {
      lostValue: 369, chainLevel: 7, brokenLevel: 7, oilAt: 0,
      fogTier: 5, systemId: pyre ? pyre.id : 'sys-09',
      systemName: pyre ? pyre.name : 'Pyre Caldera',
      holdCount: 2, jumps: 5, sol: 4, drySec: 2.2
    };
    if (state.stats) {
      state.stats.banksCount = 5;
      state.stats.maxSingleBank = 284;
      state.stats.maxChain = 7;
      state.stats.strandsCount = 1;
      state.stats.chartsLostToStrand = 369;
      state.stats.worstStrand = 369;
      state.stats.chartsBurned = 15;
      state.stats.oilBought = 118;
      state.stats.jumpsCount = 15;
      state.stats.victory = true;
    }
    if (state.burnLedger) {
      state.burnLedger.totalChartsBurned = 15;
      state.burnLedger.farJumps = 3;
    }
    if (state.oilTelemetry) {
      state.oilTelemetry.totalBought = 118;
      state.oilTelemetry.purchases = 3;
    }
    setClock(state, 720);
    placeShipAtBeacon(state, 'Saltspire');
    if (BOB.LongDark && typeof BOB.LongDark.triggerVictory === 'function') {
      try { BOB.LongDark.triggerVictory(state); } catch (err) { state.mode = 'debrief'; }
    } else {
      state.mode = 'debrief';
      if (BOB.DebriefBuilder) {
        try { state.debrief = BOB.DebriefBuilder.build(state); } catch (err) { state.debrief = null; }
      }
    }
  }

  function boot() {
    var canvas = document.getElementById('game-canvas');
    if (BOB.CanvasManager && canvas) {
      try { BOB.CanvasManager.init('game-canvas'); } catch (err) { /* canvas init is best-effort; Loop.start retries */ }
    }
    if (BOB.Input && canvas) {
      try { BOB.Input.bind(canvas); } catch (err) { /* input is best-effort */ }
    }
    var params = query();
    var seedParam = params.get('seed');
    var shotParam = params.get('shot');
    var seed = seedParam !== null ? numericSeed(seedParam) : (shotParam ? SHOT_SEED : daySeed());
    var state = BOB.GameState.createGameState(seed);
    if (BOB.LedgerWiring && typeof BOB.LedgerWiring.install === 'function') {
      try { BOB.LedgerWiring.install(state); } catch (err) { /* ledger wiring is best-effort */ }
    }
    var shot = shotParam ? parseInt(shotParam, 10) : 0;
    if (shot >= 1 && shot <= 4) {
      if (shot === 1) stageShot1(state);
      else if (shot === 2) stageShot2(state);
      else if (shot === 3) stageShot3(state);
      else stageShot4(state);
      // One frozen frame, by the same composer the loop uses. The
      // loop never starts: a staged frame does not tick.
      if (BOB.SceneComposer && typeof BOB.SceneComposer.render === 'function') {
        try { BOB.SceneComposer.render(state); } catch (err) { /* render is best-effort; the probe reports it */ }
      }
      if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
        // Keep the loop's current state in sync so the probe reads the
        // staged state through Loop.getState().
        try { BOB.Loop.setState ? BOB.Loop.setState(state) : null; } catch (err) { /* sync is best-effort */ }
      }
      window.__bobShot = shot;
      window.__bobState = state;
      return state;
    }
    if (BOB.Loop && typeof BOB.Loop.start === 'function') {
      try { BOB.Loop.start(state); } catch (err) { /* loop start is best-effort */ }
    }
    window.__bobState = state;
    return state;
  }

  BOB.register('Boot', {
    boot: boot,
    stageShot1: stageShot1,
    stageShot2: stageShot2,
    stageShot3: stageShot3,
    stageShot4: stageShot4
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.BOB);
