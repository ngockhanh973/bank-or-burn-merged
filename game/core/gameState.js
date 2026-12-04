(function (BOB) {
  'use strict';

  function createGameState(seed) {
    var runSeed = seed || 20261205;
    var rng = BOB.Random.createRng(runSeed);

    var systems = BOB.SystemsCatalog.createRunSystems();
    var routeGraph = BOB.RouteGraph.buildGraph(systems);
    var sites = BOB.SitesCatalog.createRunSites(systems, rng);
    var beacons = BOB.BeaconState.createRunBeacons(systems);
    var refits = BOB.RefitState.createRefitState();
    var chain = BOB.ChainState.createChainState();
    var oil = BOB.OilTank.createTank(refits);
    var clock = BOB.SolClock.createClock();
    var fogFront = BOB.FogFront.createFogFront(systems, beacons);
    var fogWall = BOB.FogWall.createFogWall();
    var fogBanks = BOB.FogBanks.createBanks(rng);
    var ship = BOB.ShipEntity.createShip(0, 80);
    var camera = BOB.Camera.createCamera();
    var scanPing = BOB.ScanPing.createScanState();
    var feats = BOB.FeatTracker.createFeatState();
    var discoveryLog = BOB.DiscoveryLog.createLog();
    var burnLedger = BOB.BurnLedger.createLedger();
    var oilTelemetry = BOB.OilTelemetry.createTelemetry();
    var telemetry = BOB.TelemetryRecorder.createTelemetry();
    var solArc = BOB.SolArc.createSolArc();
    var chainTrail = BOB.ChainTrail.createTrail(ship.x, ship.y);
    var chainBreak = BOB.ChainBreak.createBreakState();
    var oilParticles = BOB.OilParticles.createPool();
    var burnEffects = BOB.BurnEffects.createPool();
    var findPopups = BOB.FindPopups.createPool();
    var debris = BOB.DebrisDust.createDust(rng);
    var comets = BOB.AmbientComets.createComets(rng);
    var course = BOB.CoursePlotter.createCourse();
    var featToast = BOB.FeatToast.createToast();

    var state = {
      seed: runSeed,
      rng: rng,
      mode: 'play', // 'play' | 'map' | 'docked' | 'stranded' | 'debrief' | 'paused'
      prevMode: 'play',
      time: 0,
      currentSystemId: systems[0].id,
      banked: 0,
      totalBankedAllRuns: 0,
      targetBanked: BOB.CONST.TARGET_BANKED,
      systems: systems,
      routeGraph: routeGraph,
      sites: sites,
      beacons: beacons,
      refits: refits,
      chain: chain,
      oil: oil,
      clock: clock,
      fogFront: fogFront,
      fogWall: fogWall,
      fogBanks: fogBanks,
      ship: ship,
      camera: camera,
      scanPing: scanPing,
      feats: feats,
      discoveryLog: discoveryLog,
      burnLedger: burnLedger,
      oilTelemetry: oilTelemetry,
      telemetry: telemetry,
      solArc: solArc,
      chainTrail: chainTrail,
      chainBreak: chainBreak,
      oilParticles: oilParticles,
      burnEffects: burnEffects,
      findPopups: findPopups,
      debris: debris,
      comets: comets,
      course: course,
      featToast: featToast,
      activeSystemSites: [],
      localBeacon: null,
      candidateRoutes: [],
      selectedRouteIndex: 0,
      hoveredSystemId: null,
      hoveredRefitId: null,
      lastStrandReport: null,
      debrief: null,
      isNewBest: false,
      storyBanner: BOB.StoryCallouts.getOpeningCallout(),
      onboarding: {
        hasFoundFirst: false,
        hasBankedFirst: false,
        hasScanned: false,
        hasJumped: false,
        arrowPulse: 0
      },
      stats: {
        findsCount: 0,
        banksCount: 0,
        jumpsCount: 0,
        strandsCount: 0,
        maxChain: 1,
        maxSingleBank: 0,
        chartsBurned: 0,
        chartsLostToStrand: 0,
        oilBought: 0,
        oilSpent: 0,
        systemsVisited: { 'sys-01': true },
        deepestFogTier: 1,
        worstStrand: null,
        victory: false,
        endReason: null
      }
    };

    enterSystem(state, systems[0].id, true);
    BOB.FogFront.syncSystemTiers(state);
    state.candidateRoutes = BOB.RoutePlanner.computeRoutes(state);
    BOB.Camera.updateCamera(state.camera, state.ship, 1.0);
    return state;
  }

  function getSystemById(state, id) {
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === id) return state.systems[i];
    }
    return state.systems[0];
  }

  function enterSystem(state, systemId, isInitialStart) {
    state.currentSystemId = systemId;
    state.stats.systemsVisited[systemId] = true;
    var sys = getSystemById(state, systemId);

    var tier = sys.currentFogTier || sys.baseFogTier || 1;
    if (tier > state.stats.deepestFogTier) {
      state.stats.deepestFogTier = tier;
    }

    state.activeSystemSites = BOB.SiteSpawner.layoutSystemSites(state, sys, isInitialStart);
    state.localBeacon = BOB.BeaconState.getLocalBeaconForSystem(state, sys);

    // Place ship near entry point; on initial start place right next to first green glint!
    if (isInitialStart) {
      state.ship.x = -120;
      state.ship.y = 75;
      state.ship.angle = -0.14;
      state.ship.vx = 0;
      state.ship.vy = 0;
    } else {
      state.ship.x = -210;
      state.ship.y = 65;
      state.ship.angle = -0.08;
      state.ship.vx = 48;
      state.ship.vy = 0;
    }

    state.ship.docked = false;
    state.ship.dockedBeaconId = null;
    state.course.active = false;
    state.findPopups.items.length = 0;
    BOB.ChainTrail.resetTrail(state.chainTrail, state.ship.x, state.ship.y);
    BOB.FogWall.resetForSystem(state.fogWall, tier, state.clock.sol);
    state.candidateRoutes = BOB.RoutePlanner.computeRoutes(state);
  }

  function setMode(state, nextMode) {
    if (state.mode === nextMode) return;
    state.prevMode = state.mode;
    state.mode = nextMode;
    if (nextMode === 'map' || nextMode === 'docked') {
      state.candidateRoutes = BOB.RoutePlanner.computeRoutes(state);
    }
  }

  BOB.register('GameState', {
    createGameState: createGameState,
    getSystemById: getSystemById,
    enterSystem: enterSystem,
    setMode: setMode
  });
})(window.BOB);
