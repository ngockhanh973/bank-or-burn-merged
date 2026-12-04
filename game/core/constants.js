(function (BOB) {
  'use strict';

  var CONST = {
    VIEW_W: 1280,
    VIEW_H: 720,
    WORLD_RADIUS: 1180,

    // Art Direction Palette (mandatory)
    PALETTE: {
      lanternGold: '#F5B942',
      lanternBright: '#FFE49E',
      lanternAmber: '#D98A2B',
      deepTeal: '#0E3A3A',
      midTeal: '#175456',
      luminousTeal: '#287778',
      seafoam: '#4EA8A2',
      indigoDeep: '#132440',
      indigoMid: '#1E3557',
      cream: '#F2E8D5',
      creamSoft: '#D9CDB8',
      coral: '#E4572E',
      coralBright: '#FF7B54',
      glintGreen: '#5BE8A5',
      glintBright: '#A6FFD4',
      inkDark: '#0D2024',
      panelGlass: 'rgba(13, 38, 42, 0.84)',
      panelBorder: 'rgba(245, 185, 66, 0.55)'
    },

    // Core Gameplay Economy
    TARGET_BANKED: 1000,
    CHAIN_MIN: 1,
    CHAIN_MAX: 8,
    HOLD_CAPACITY: 10,

    // Sol & Long Dark Timing
    TOTAL_SOLS: 6,
    SOL_DURATION_SEC: 120, // 2:00 per sol, 12:00 full run

    // Oil & Thrust
    OIL_BASE_MAX: 100,
    OIL_BURN_PER_SEC: 1.0,
    OIL_BUY_COST_BANKED: 25,
    OIL_BUY_AMOUNT: 40,
    OIL_LOW_WARN: 22,
    OIL_CRIT_WARN: 10,

    // Burn-to-Jump Tiers
    BURN_COSTS: {
      near: { charts: 1, oil: 10, solFraction: 0.25, label: 'NEAR LANE' },
      mid: { charts: 2, oil: 7, solFraction: 0.40, label: 'MID DRIFT' },
      far: { charts: 3, oil: 5, solFraction: 0.20, label: 'FAR BURN' }
    },

    // Fog Tier Multipliers
    FOG_MULTIPLIERS: [1.0, 1.25, 1.5, 1.75, 2.0],

    // Refit Pricing
    REFIT_PRICES: [60, 150, 300],
    FEAT_REWARD_BANKED: 25,

    // Physics
    SHIP_THRUST_ACCEL: 270,
    SHIP_MAX_SPEED: 295,
    SHIP_TURN_RATE: 3.1,
    SHIP_DRAG: 0.986,
    SHIP_BRAKE_DRAG: 0.92,
    SHIP_COLLIDE_RADIUS: 42,
    SITE_PICKUP_RADIUS: 62,
    BEACON_DOCK_RADIUS: 138,
    SCAN_COOLDOWN_SEC: 1.3,
    SCAN_BASE_RADIUS: 520,
    STRAND_GRACE_SEC: 2.2
  };

  BOB.register('CONST', CONST);
})(window.BOB);
