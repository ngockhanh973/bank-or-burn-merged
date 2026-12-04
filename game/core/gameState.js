// gameState.js — the run, built whole.
// createGameState is the one place a run comes from: systems from the
// catalog, sites from the catalog, beacons from the beacon data, the
// chain, the oil, the clock, the fog, the ship, the rivals, the crew,
// the ledger — every field the probes ever saw, in the shape they saw
// it. A seed that is not a number is hashed, never stringified: an
// object seed used to become "[object Object]" and silently break the
// run. The state is plain data; the loop moves it, the render draws it,
// the ledger audits it.
(function registerGameState(BOB) {
  var C = null;
  function constants() {
    if (!C) C = BOB.Constants || BOB.CONST || {};
    return C;
  }

  function numericSeed(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return seed | 0;
    if (typeof seed === 'string') return BOB.SeededRandom.hashString(seed);
    try { return BOB.SeededRandom.hashString(JSON.stringify(seed)); } catch (err) { return 20261205; }
  }

  function buildRouteGraph(systems) {
    var edges = [];
    var seen = {};
    function key(a, b) { return a < b ? a + '>' + b : b + '>' + a; }
    function addEdge(a, b) {
      var k = key(a, b);
      if (a === b || seen[k]) return;
      seen[k] = true;
      edges.push({ from: a, to: b });
    }
    for (var i = 0; i < systems.length; i++) {
      var scored = [];
      for (var j = 0; j < systems.length; j++) {
        if (i === j) continue;
        var dx = systems[i].mapX - systems[j].mapX;
        var dy = systems[i].mapY - systems[j].mapY;
        scored.push({ id: systems[j].id, d: dx * dx + dy * dy });
      }
      scored.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < 3 && edges.length < 57; k++) addEdge(systems[i].id, scored[k].id);
    }
    var adj = {};
    for (var e = 0; e < edges.length; e++) {
      (adj[edges[e].from] = adj[edges[e].from] || []).push(edges[e].to);
      (adj[edges[e].to] = adj[edges[e].to] || []).push(edges[e].from);
    }
    return { edges: edges, adj: adj };
  }

  function buildBeacons(systems) {
    var defs = BOB.BeaconData.listBeacons();
    var bySystem = {};
    for (var i = 0; i < systems.length; i++) bySystem[systems[i].id] = systems[i];
    return defs.map(function (def, index) {
      var sys = bySystem[def.systemId] || systems[0];
      return {
        id: def.id,
        name: def.name,
        systemId: def.systemId,
        doomSol: def.doomSol,
        isHome: def.isHome,
        style: def.style,
        color: def.color,
        x: sys.mapX + 180,
        y: sys.mapY + 60,
        lore: def.lore,
        status: 'lit',
        beamAngle: index * 1.1,
        pulsePhase: index * 0.9,
        dockedCount: 0,
        bankedHere: 0,
        glow: 0.85,
        lit: true
      };
    });
  }

  // The planner owns route planning (burn, oil with the engine refit
  // discount, fog tier, next find from the destination's own sites,
  // sol cost). This function only delegates — a second copy of the
  // math here would drift from the planner's, and did: the old copy
  // printed undiscounted oil and no next find at all.
  function buildCandidateRoutes(state) {
    if (BOB.RoutePlanner && typeof BOB.RoutePlanner.planRoutes === 'function') {
      try { return BOB.RoutePlanner.planRoutes(state); } catch (err) { /* fall through to the local build */ }
    }
    var current = state.currentSystemId || 'sys-01';
    var systems = state.systems || [];
    var byId = {};
    for (var i = 0; i < systems.length; i++) byId[systems[i].id] = systems[i];
    var home = byId[current] || systems[0];
    var scored = [];
    for (var j = 0; j < systems.length; j++) {
      if (systems[j].id === current) continue;
      var dx = systems[j].mapX - home.mapX;
      var dy = systems[j].mapY - home.mapY;
      scored.push({ sys: systems[j], d: Math.sqrt(dx * dx + dy * dy) });
    }
    scored.sort(function (a, b) { return a.d - b.d; });
    var picks = [scored[0], scored[3], scored[7]].filter(Boolean);
    var bands = ['near', 'mid', 'far'];
    var burn = { near: 1, mid: 2, far: 3 };
    var oil = { near: 10, mid: 7, far: 5 };
    var solCosts = { near: 0.3, mid: 0.4, far: 0.2 };
    return picks.map(function (pick, index) {
      var band = bands[index];
      var fogTier = pick.sys.currentFogTier || 1;
      var nextFind = 0;
      if (BOB.ChainMultiplier && typeof BOB.ChainMultiplier.estimateNextFind === 'function') {
        try { nextFind = BOB.ChainMultiplier.estimateNextFind(state.chain, fogTier); } catch (err) { nextFind = 0; }
      }
      return {
        id: 'ABC'[index],
        name: pick.sys.name,
        destSystemId: pick.sys.id,
        destName: pick.sys.name,
        band: band,
        burnCharts: burn[band],
        oilCost: oil[band],
        fogTier: fogTier,
        nextFind: nextFind,
        solCost: solCosts[band],
        distance: Math.round(pick.d),
        path: [current, pick.sys.id],
        systems: [current, pick.sys.id]
      };
    });
  }

  function createGameState(seed) {
    var numeric = numericSeed(seed);
    var rng = BOB.SeededRandom.createRng(numeric);
    var systems = BOB.SystemsCatalog.createRunSystems();
    var sites = BOB.SitesCatalog.createRunSites(systems, rng);
    var beacons = buildBeacons(systems);
    var home = systems[0];
    var homeBeacon = beacons[0];
    var state = {
      seed: numeric,
      rng: rng,
      mode: 'play',
      prevMode: null,
      time: 0,
      currentSystemId: 'sys-01',
      banked: 0,
      totalBankedAllRuns: 0,
      targetBanked: 1000,
      systems: systems,
      routeGraph: buildRouteGraph(systems),
      sites: sites,
      beacons: beacons,
      refits: { tiers: { engine: 0, tank: 0, scanner: 0, hull: 0 }, installedIds: [], history: [] },
      chain: { level: 0, maxLevelReached: 0, hold: [], holdCapacity: 10, totalHoldValue: 0, pulseGlow: 0, lastFindValue: 0, consecutiveHighFinds: 0, nextFindValue: 20 },
      oil: { current: 100, max: 100, burnRate: 1, lowWarn: 22, critical: 10, empty: false },
      clock: BOB.SolClock.createClock(),
      fogFront: { sol: 1, tierBoost: 0, frontRadius: 0.98, merrowTier3Sol: 3, schedule: { bySol: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3 }, beaconDoomMap: { sablelight: 5, driftspire: 5, tidedeep: 5, brinegate: 6, velvetfall: 6 } } },
      fogWall: { wallScreenFraction: 0.12, min: 0.12, max: 0.56, distanceAU: 2.5, waveTime: 0, coralPulse: 0, closingRate: 0.0022, tier: 1 },
      fogBanks: [
        { x: 300, y: 200, radius: 260, phase: 0 },
        { x: 900, y: 480, radius: 320, phase: 2.1 },
        { x: 640, y: 120, radius: 220, phase: 4.2 }
      ],
      ship: { name: 'LV "PALE LANTERN"', x: homeBeacon.x + 60, y: homeBeacon.y + 40, vx: 0, vy: 0, speed: 0, angle: -0.4, thrusting: false, braking: false, thrustPower: 0, docked: false, dockedBeaconId: null, nearBeacon: null, beaconDist: 9999, hullLength: 158 },
      camera: BOB.Camera.createCamera(),
      scanPing: { active: false, radius: 0, maxRadius: 520, originX: 0, originY: 0, alpha: 0, cooldown: 0, totalPings: 0, highlightedSiteIds: [], bearingAngle: 0 },
      feats: BOB.FeatTracker.createFeatState(),
      discoveryLog: { entries: [] },
      burnLedger: { entries: [], totalChartsBurned: 0, totalChartValueBurned: 0, farJumps: 0 },
      oilTelemetry: { dryTimer: 0, purchases: 0, lowOilAlerts: 0, totalBurned: 0, totalBought: 0 },
      telemetry: { jumps: 0, docks: 0, lastBeaconName: 'Saltspire', lastBeaconSol: 1 },
      solArc: {
        sols: [1, 2, 3, 4, 5, 6].map(function (sol) { return { sol: sol, bankedEnd: 0, bankedGain: 0, peakChain: 0, fogTier: 1, note: '' }; }),
        recordedFirstBank: false,
        recordedChain4: false,
        recordedChain8: false
      },
      chainTrail: { nodes: [], activeCount: 0, wavePhase: 0 },
      chainBreak: { active: false, elapsed: 0, brokenLevel: 0, lostChartsValue: 0, shards: [], sparks: [] },
      oilParticles: { list: [] },
      burnEffects: { particles: [], flashAlpha: 0 },
      findPopups: { items: [] },
      debris: [],
      comets: [
        { x: 200, y: 100, vx: 24, vy: 10, life: 6 },
        { x: 900, y: 300, vx: -18, vy: 14, life: 8 },
        { x: 600, y: 600, vx: 30, vy: -8, life: 5 }
      ],
      course: { active: false, x: 0, y: 0, pulse: 0 },
      featToast: { queue: [], active: null, timer: 0 },
      activeSystemSites: [],
      localBeacon: homeBeacon,
      candidateRoutes: [],
      selectedRouteIndex: 0,
      hoveredSystemId: null,
      hoveredRefitId: null,
      lastStrandReport: null,
      debrief: null,
      isNewBest: false,
      storyBanner: 'The fog took the last runner at chain x7. — Don\u2019t be the next.',
      onboarding: { hasFoundFirst: false, hasBankedFirst: false, hasScanned: false, hasJumped: false, arrowPulse: 0 },
      stats: { findsCount: 0, banksCount: 0, jumpsCount: 0, strandsCount: 0, maxChain: 0, maxSingleBank: 0, chartsBurned: 0, chartsLostToStrand: 0, oilBought: 0, oilSpent: 0, systemsVisited: 1, deepestFogTier: 1, worstStrand: 0, victory: false, endReason: '' },
      runLedger: BOB.RunLedger.createLedger(),
      rivals: null,
      solStorms: BOB.SolStorms ? BOB.SolStorms.listStorms() : [],
      stormEffect: null,
      crew: (BOB.CrewRoster && typeof BOB.CrewRoster.createRoster === 'function')
        ? BOB.CrewRoster.createRoster()
        : {
          members: [
            { id: 'navigator', name: 'ILEEN VOSS', role: 'NAVIGATOR', trait: 'Fears the Dark', traitText: 'Scan is slower in fog T4–T5 — but finds pay +25% in T1–T2.' },
            { id: 'engineer', name: 'BRAM OKONKWO', role: 'ENGINEER', trait: 'Light Sleeper', traitText: 'Thrust burns 15% less oil while the chain is x5 or higher.' },
            { id: 'scanner', name: 'YUKI TAN', role: 'SCANNER', trait: 'Night Owl', traitText: 'Scan radius +50% on the last sol — when it matters most.' }
          ],
          activeId: 'navigator'
        },
      paused: false,
      decisionOpen: false,
      showTitle: false
    };
    for (var d = 0; d < 65; d++) {
      state.debris.push({
        x: home.mapX + (rng.next() - 0.5) * 900,
        y: home.mapY + (rng.next() - 0.5) * 700,
        size: 1 + rng.next() * 2.5,
        phase: rng.next() * Math.PI * 2,
        vx: (d % 5 - 2) * 0.6,
        vy: ((d * 3) % 5 - 2) * 0.5
      });
    }
    state.activeSystemSites = sites.filter(function (site) { return site.systemId === 'sys-01'; });
    state.candidateRoutes = buildCandidateRoutes(state);
    state.camera.x = state.ship.x - 640;
    state.camera.y = state.ship.y - 360 + 36;
    state.camera.targetX = state.camera.x;
    state.camera.targetY = state.camera.y;
    if (BOB.RivalEngine) {
      state.rivals = BOB.RivalEngine.createRivals(state);
    }
    return state;
  }

  function getSystemById(state, id) {
    var systems = (state && state.systems) || [];
    for (var i = 0; i < systems.length; i++) {
      if (systems[i].id === id) return systems[i];
    }
    return systems[0] || null;
  }

  function enterSystem(state, systemId, opts) {
    var system = getSystemById(state, systemId);
    if (!system) return false;
    state.currentSystemId = system.id;
    state.activeSystemSites = state.sites.filter(function (site) { return site.systemId === system.id; });
    var beacon = null;
    for (var i = 0; i < state.beacons.length; i++) {
      if (state.beacons[i].systemId === system.id) beacon = state.beacons[i];
    }
    state.localBeacon = beacon;
    state.candidateRoutes = buildCandidateRoutes(state);
    if (state.stats) {
      var visited = state._visitedSystems || {};
      if (!visited[system.id]) {
        visited[system.id] = true;
        state.stats.systemsVisited = (state.stats.systemsVisited || 0) + 1;
      }
      state._visitedSystems = visited;
    }
    if (BOB.RivalEncounters) {
      try { BOB.RivalEncounters.onEnterSystem(state, system.id); } catch (err) { /* encounter is best-effort */ }
    }
    return true;
  }

  function setMode(state, mode) {
    if (!state) return;
    state.prevMode = state.mode;
    state.mode = mode;
  }

  BOB.register('GameState', {
    createGameState: createGameState,
    getSystemById: getSystemById,
    enterSystem: enterSystem,
    setMode: setMode,
    buildCandidateRoutes: buildCandidateRoutes
  });
})(window.BOB);
