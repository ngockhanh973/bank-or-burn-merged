(function (BOB) {
  'use strict';

  function createFogWall() {
    return {
      wallScreenFraction: 0.14, // fraction of screen width from left edge occupied by the cloud wall
      minFraction: 0.12,
      maxFraction: 0.56,
      distanceAU: 2.6,
      waveTime: 0,
      coralPulse: 0,
      closingRate: 0.0032,
      tier: 1
    };
  }

  function resetForSystem(wall, fogTier, sol) {
    wall.tier = fogTier || 1;
    var baseFrac = 0.10 + (wall.tier - 1) * 0.028 + Math.max(0, (sol || 1) - 1) * 0.012;
    wall.wallScreenFraction = BOB.Math2D.clamp(baseFrac, 0.11, 0.25);
    wall.closingRate = BOB.FogTiers.getTier(wall.tier).wallSpeed;
    wall.distanceAU = Math.max(0.8, 3.4 - wall.tier * 0.42 - (sol - 1) * 0.15);
  }

  function nudgeForSolAdvance(wall, fogTier, sol) {
    wall.tier = fogTier || wall.tier;
    wall.closingRate = BOB.FogTiers.getTier(wall.tier).wallSpeed;
    wall.wallScreenFraction = Math.min(0.36, wall.wallScreenFraction + 0.04);
    wall.distanceAU = Math.max(0.5, wall.distanceAU - 0.35);
  }

  function update(wall, state, dt) {
    wall.waveTime += dt * (0.9 + wall.tier * 0.18);
    wall.coralPulse += dt * 3.1;

    // Gentle menacing advance while undocked
    if (state.mode === 'play' && !state.ship.docked) {
      var rate = wall.closingRate * (state.oil.empty ? 3.2 : 1.0);
      wall.wallScreenFraction = BOB.Math2D.clamp(
        wall.wallScreenFraction + rate * dt,
        wall.minFraction,
        wall.maxFraction
      );
      var remainFrac = Math.max(0, 0.52 - wall.wallScreenFraction);
      wall.distanceAU = Math.max(0.1, +(remainFrac * 6.2).toFixed(1));
    }
  }

  function getWallEdgeX(wall, screenY) {
    var base = wall.wallScreenFraction * BOB.CONST.VIEW_W;
    var billow =
      Math.sin(screenY * 0.011 + wall.waveTime * 1.4) * 26 +
      Math.cos(screenY * 0.023 - wall.waveTime * 0.9) * 14 +
      Math.sin(screenY * 0.005 + wall.waveTime * 0.5) * 18;
    return base + billow;
  }

  function isShipEngulfed(wall, ship, camera) {
    if (wall.wallScreenFraction < 0.44) return false;
    var pt = BOB.Camera.worldToScreen(camera, ship.x, ship.y);
    var edgeX = getWallEdgeX(wall, pt.y);
    return pt.x < edgeX - 24;
  }

  BOB.register('FogWall', {
    createFogWall: createFogWall,
    resetForSystem: resetForSystem,
    nudgeForSolAdvance: nudgeForSolAdvance,
    update: update,
    getWallEdgeX: getWallEdgeX,
    isShipEngulfed: isShipEngulfed
  });
})(window.BOB);
