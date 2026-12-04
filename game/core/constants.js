// constants.js — every number the game agrees on, in one place.
// These are the probed constants of the base game, kept exactly: the
// 1,000-chart target, the x8 chain cap, the 6 sols of 120 seconds, oil at
// 100 max burning 1 a second, 25 banked for 40 oil, refits at 60/150/300,
// fog multipliers 1.0 to 2.0, burns of 1/2/3 charts by distance. Changing
// a number here changes the whole economy — which is why there is exactly
// one place to change it, and why the balance sim reads from here.
(function registerConstants(BOB) {
  var CONST = {
    TARGET_BANKED: 1000,
    CHAIN_MAX: 8,
    HOLD_CAPACITY: 10,
    TOTAL_SOLS: 6,
    SOL_DURATION_SEC: 120,
    OIL_BASE_MAX: 100,
    OIL_BURN_PER_SEC: 1,
    OIL_BUY_COST_BANKED: 25,
    OIL_BUY_AMOUNT: 40,
    FEAT_REWARD_BANKED: 25,
    REFIT_PRICES: [60, 150, 300],
    FOG_MULTIPLIERS: [1, 1.25, 1.5, 1.75, 2],
    BURN_COSTS: {
      near: { charts: 1, oil: 10 },
      mid: { charts: 2, oil: 7 },
      far: { charts: 3, oil: 5 }
    },
    WORLD_RADIUS: 1180,
    VIEW_W: 1280,
    VIEW_H: 720,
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
    STRAND_GRACE_SEC: 2.2,
    OIL_LOW_WARN: 22,
    OIL_CRIT_WARN: 10,
    PALETTE: {
      lanternGold: '#F5B942',
      deepTeal: '#0E3A3A',
      cream: '#F2E8D5',
      coral: '#E4572E',
      green: '#7FE08A',
      seafoam: '#4EA8A2',
      deepSpace: '#06121C'
    }
  };

  BOB.register('Constants', CONST);
  BOB.CONST = CONST;
  if (typeof window !== 'undefined') window.BOB_CONST = CONST;
})(window.BOB);
