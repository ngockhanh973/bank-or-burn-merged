(function (BOB) {
  'use strict';

  function boot() {
    var required = [
      'CONST', 'Random', 'Math2D', 'Events', 'Input', 'Camera', 'SolClock', 'SaveRun', 'GameState', 'Loop',
      'ChainState', 'ChainMultiplier', 'ChainTrail', 'ChainBreak', 'ChainForecast', 'ChainHold', 'ChainMilestones', 'ChainAnalytics',
      'JumpCost', 'RoutePlanner', 'BurnExecutor', 'BurnLedger', 'BurnEffects', 'RouteGraph', 'CoursePlotter',
      'OilTank', 'ThrustPhysics', 'OilShop', 'DriftMonitor', 'OilTelemetry', 'OilParticles',
      'FogTiers', 'FogFront', 'FogWall', 'FogBanks', 'FogDrift', 'FogVisibility', 'FogHazards', 'FogTimeline', 'FogShaderCanvas', 'FogPressure',
      'BeaconData', 'BeaconState', 'Docking', 'Banking', 'BeaconDoom', 'BeaconRouteHint', 'BeaconServices', 'BeaconLights',
      'RefitCatalog', 'RefitState', 'RefitEffects', 'RefitShop', 'RefitRecommendations', 'RefitVisuals', 'RefitHistory', 'RefitSummary',
      'FindKinds', 'SystemsCatalog', 'SitesCatalog', 'SiteState', 'ScanPing', 'FindCollector', 'DiscoveryLog', 'GlintBeaconCue', 'WorldDatasheets', 'SiteSpawner', 'FindPopups', 'SiteMetrics',
      'FeatsCatalog', 'FeatTracker', 'FeatToast', 'FeatProgress', 'FeatRewards', 'FeatCategories',
      'LongDark', 'SolArc', 'StormClockUi', 'StormEvents', 'RankCalculator', 'DebriefBuilder',
      'WhyStranded', 'Postmortem', 'ForecastEngine', 'LiveAdvice', 'DecisionDilemma', 'RiskMeter', 'TelemetryRecorder', 'StoryCallouts',
      'ShipEntity', 'LanternLight', 'WorldArchetypes', 'WorldTextureCache', 'GasGiantLimb', 'BeaconEntity', 'GlintEntity', 'DebrisDust', 'LanternStar', 'AmbientComets',
      'CanvasManager', 'NebulaBackdrop', 'StarfieldRender', 'PlanetLimbRender', 'WorldRender', 'FogRender', 'BeaconRender', 'GlintRender', 'ShipRender', 'ThrustPlumeRender', 'ChainRender', 'ScanPingRender', 'LightPoolsRender', 'SceneComposer',
      'UiTheme', 'OneRuleBanner', 'TopBar', 'DecisionBanner', 'FirstMoveHint', 'DiscoveryLogUi', 'ControlsGridUi', 'StarChartUi', 'RouteCardsUi', 'ForecastPanelUi', 'RefitShopUi', 'DecisionModalUi', 'StrandedUi', 'DebriefUi', 'PauseUi', 'TooltipUi',
      'AudioEngine', 'PingSound', 'BankChime', 'StrandSting'
    ];

    BOB.assertModules(required);
    BOB.Loop.start('game-canvas');
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  BOB.register('Boot', { boot: boot });
})(window.BOB);
