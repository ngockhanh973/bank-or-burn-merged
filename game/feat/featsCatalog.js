(function (BOB) {
  'use strict';

  // Exactly 60 distinct, genuinely trackable Feats (+25 banked charts on first completion)
  var FEATS = [
    // Chain Mastery (1-10)
    { id: 'feat-01', cat: 'Chain', name: 'FIRST SPARK', desc: 'Reach chain x2', check: function (s) { return s.stats.maxChain >= 2; } },
    { id: 'feat-02', cat: 'Chain', name: 'TRIPLE LANTERN', desc: 'Reach chain x3', check: function (s) { return s.stats.maxChain >= 3; } },
    { id: 'feat-03', cat: 'Chain', name: 'FIRST CHAIN x4', desc: 'Reach chain x4', check: function (s) { return s.stats.maxChain >= 4; } },
    { id: 'feat-04', cat: 'Chain', name: 'HIGH WIRE x5', desc: 'Reach chain x5', check: function (s) { return s.stats.maxChain >= 5; } },
    { id: 'feat-05', cat: 'Chain', name: 'GAMBLER x6', desc: 'Reach chain x6', check: function (s) { return s.stats.maxChain >= 6; } },
    { id: 'feat-06', cat: 'Chain', name: 'LAST RUNNER x7', desc: 'Reach chain x7', check: function (s) { return s.stats.maxChain >= 7; } },
    { id: 'feat-07', cat: 'Chain', name: 'FIRST CHAIN x8', desc: 'Reach maximum chain x8', check: function (s) { return s.stats.maxChain >= 8; } },
    { id: 'feat-08', cat: 'Chain', name: 'HOLD FULL', desc: 'Carry 10/10 charts in hold', check: function (s) { return s.chain.hold.length >= 10; } },
    { id: 'feat-09', cat: 'Chain', name: 'HEAVY CARGO', desc: 'Carry 250+ unbanked charts', check: function (s) { return s.chain.totalHoldValue >= 250; } },
    { id: 'feat-10', cat: 'Chain', name: 'CROWN GAMBLE', desc: 'Carry 450+ unbanked charts', check: function (s) { return s.chain.totalHoldValue >= 450; } },

    // Banking & Wealth (11-20)
    { id: 'feat-11', cat: 'Bank', name: 'FIRST DEPOSIT', desc: 'Bank charts at any beacon', check: function (s) { return s.stats.banksCount >= 1; } },
    { id: 'feat-12', cat: 'Bank', name: 'STEADY RUNNER', desc: 'Bank 3 times in a run', check: function (s) { return s.stats.banksCount >= 3; } },
    { id: 'feat-13', cat: 'Bank', name: 'HARBOR REGULAR', desc: 'Bank 5 times in a run', check: function (s) { return s.stats.banksCount >= 5; } },
    { id: 'feat-14', cat: 'Bank', name: 'BANK 150 IN ONE DOCK', desc: 'Bank 150+ in a single dock', check: function (s) { return s.stats.maxSingleBank >= 150; } },
    { id: 'feat-15', cat: 'Bank', name: 'BANK 300 IN ONE DOCK', desc: 'Bank 300+ in a single dock', check: function (s) { return s.stats.maxSingleBank >= 300; } },
    { id: 'feat-16', cat: 'Bank', name: 'BANK 500 IN ONE DOCK', desc: 'Bank 500+ in a single dock', check: function (s) { return s.stats.maxSingleBank >= 500; } },
    { id: 'feat-17', cat: 'Bank', name: 'QUARTER LEDGER', desc: 'Reach 250 banked charts', check: function (s) { return s.banked >= 250; } },
    { id: 'feat-18', cat: 'Bank', name: 'HALFWAY HOME', desc: 'Reach 500 banked charts', check: function (s) { return s.banked >= 500; } },
    { id: 'feat-19', cat: 'Bank', name: 'NEAR MASTER', desc: 'Reach 750 banked charts', check: function (s) { return s.banked >= 750; } },
    { id: 'feat-20', cat: 'Bank', name: 'CHARTMASTER', desc: 'Bank 1,000 charts', check: function (s) { return s.banked >= 1000; } },

    // Burn-to-Jump & Routes (21-30)
    { id: 'feat-21', cat: 'Burn', name: 'FIRST IGNITION', desc: 'Burn charts to jump once', check: function (s) { return s.stats.jumpsCount >= 1; } },
    { id: 'feat-22', cat: 'Burn', name: 'LANE HOPPER', desc: 'Complete 4 burn jumps', check: function (s) { return s.stats.jumpsCount >= 4; } },
    { id: 'feat-23', cat: 'Burn', name: 'ATLAS BURNER', desc: 'Complete 8 burn jumps', check: function (s) { return s.stats.jumpsCount >= 8; } },
    { id: 'feat-24', cat: 'Burn', name: 'STAR NOMAD', desc: 'Complete 14 burn jumps', check: function (s) { return s.stats.jumpsCount >= 14; } },
    { id: 'feat-25', cat: 'Burn', name: 'PYRE FUEL', desc: 'Burn 10 charts total', check: function (s) { return s.stats.chartsBurned >= 10; } },
    { id: 'feat-26', cat: 'Burn', name: 'FURNACE LEDGER', desc: 'Burn 25 charts total', check: function (s) { return s.stats.chartsBurned >= 25; } },
    { id: 'feat-27', cat: 'Burn', name: 'ASHES TO DISTANCE', desc: 'Burn 45 charts total', check: function (s) { return s.stats.chartsBurned >= 45; } },
    { id: 'feat-28', cat: 'Burn', name: 'FAR BURN LEAP', desc: 'Execute a 3-chart Far Burn', check: function (s) { return s.burnLedger.farJumps >= 1; } },
    { id: 'feat-29', cat: 'Burn', name: 'DEEP LEAPER', desc: 'Execute 3 Far Burn jumps', check: function (s) { return s.burnLedger.farJumps >= 3; } },
    { id: 'feat-30', cat: 'Burn', name: 'OIL BUYER', desc: 'Refuel oil at a beacon', check: function (s) { return s.stats.oilBought >= 40; } },

    // Fog & Storm Survival (31-40)
    { id: 'feat-31', cat: 'Fog', name: 'MIST BREAKER', desc: 'Enter Fog Tier 2', check: function (s) { return s.stats.deepestFogTier >= 2; } },
    { id: 'feat-32', cat: 'Fog', name: 'SHROUD RUNNER', desc: 'Enter Fog Tier 3', check: function (s) { return s.stats.deepestFogTier >= 3; } },
    { id: 'feat-33', cat: 'Fog', name: 'SQUALL RIDER', desc: 'Enter Fog Tier 4', check: function (s) { return s.stats.deepestFogTier >= 4; } },
    { id: 'feat-34', cat: 'Fog', name: 'SURVIVE FOG TIER 5', desc: 'Reach Fog Tier 5 and keep flying', check: function (s) { return s.stats.deepestFogTier >= 5; } },
    { id: 'feat-35', cat: 'Fog', name: 'SOL 2 DAWN', desc: 'Reach Sol 2', check: function (s) { return s.clock.sol >= 2; } },
    { id: 'feat-36', cat: 'Fog', name: 'MERROW WATCH', desc: 'Reach Sol 3', check: function (s) { return s.clock.sol >= 3; } },
    { id: 'feat-37', cat: 'Fog', name: 'MIDSTORM PUSH', desc: 'Reach Sol 4', check: function (s) { return s.clock.sol >= 4; } },
    { id: 'feat-38', cat: 'Fog', name: 'FALL OF SABLELIGHT', desc: 'Reach Sol 5', check: function (s) { return s.clock.sol >= 5; } },
    { id: 'feat-39', cat: 'Fog', name: 'LONG DARK VETERAN', desc: 'Reach Sol 6', check: function (s) { return s.clock.sol >= 6; } },
    { id: 'feat-40', cat: 'Fog', name: 'LESSON IN ASH', desc: 'Survive and recover from a strand', check: function (s) { return s.stats.strandsCount >= 1; } },

    // Exploration & Discovery (41-50)
    { id: 'feat-41', cat: 'Explore', name: 'FIRST PING', desc: 'Trigger a lantern scan ping', check: function (s) { return s.scanPing.totalPings >= 1; } },
    { id: 'feat-42', cat: 'Explore', name: 'SONAR CHORUS', desc: 'Trigger 10 lantern scan pings', check: function (s) { return s.scanPing.totalPings >= 10; } },
    { id: 'feat-43', cat: 'Explore', name: 'FIRST FIND', desc: 'Discover 1 site', check: function (s) { return s.stats.findsCount >= 1; } },
    { id: 'feat-44', cat: 'Explore', name: 'CHART COLLECTOR', desc: 'Discover 8 sites', check: function (s) { return s.stats.findsCount >= 8; } },
    { id: 'feat-45', cat: 'Explore', name: 'SHOAL SURVEYOR', desc: 'Discover 18 sites', check: function (s) { return s.stats.findsCount >= 18; } },
    { id: 'feat-46', cat: 'Explore', name: 'DEEP CARTOGRAPHER', desc: 'Discover 32 sites', check: function (s) { return s.stats.findsCount >= 32; } },
    { id: 'feat-47', cat: 'Explore', name: 'HALF ATLAS', desc: 'Discover 48 sites', check: function (s) { return s.stats.findsCount >= 48; } },
    { id: 'feat-48', cat: 'Explore', name: 'SYSTEM SCOUT', desc: 'Visit 4 distinct systems', check: function (s) { return Object.keys(s.stats.systemsVisited).length >= 4; } },
    { id: 'feat-49', cat: 'Explore', name: 'SECTOR PILOT', desc: 'Visit 10 distinct systems', check: function (s) { return Object.keys(s.stats.systemsVisited).length >= 10; } },
    { id: 'feat-50', cat: 'Explore', name: 'SHOAL NAVIGATOR', desc: 'Visit 16 distinct systems', check: function (s) { return Object.keys(s.stats.systemsVisited).length >= 16; } },

    // Refits & Special Finds (51-60)
    { id: 'feat-51', cat: 'Refit', name: 'FIRST REFIT', desc: 'Install 1 ship refit', check: function (s) { return s.refits.installedIds.length >= 1; } },
    { id: 'feat-52', cat: 'Refit', name: 'OUTFITTED CUTTER', desc: 'Install 3 ship refits', check: function (s) { return s.refits.installedIds.length >= 3; } },
    { id: 'feat-53', cat: 'Refit', name: 'LANTERN DREADNOUGHT', desc: 'Install 6 ship refits', check: function (s) { return s.refits.installedIds.length >= 6; } },
    { id: 'feat-54', cat: 'Refit', name: 'MASTER ENGINEER', desc: 'Install 9 ship refits', check: function (s) { return s.refits.installedIds.length >= 9; } },
    { id: 'feat-55', cat: 'Refit', name: 'MAX ENGINE', desc: 'Install Engine Tier 3', check: function (s) { return s.refits.tiers.engine >= 3; } },
    { id: 'feat-56', cat: 'Refit', name: 'MAX TANK', desc: 'Install Tank Tier 3', check: function (s) { return s.refits.tiers.tank >= 3; } },
    { id: 'feat-57', cat: 'Refit', name: 'MAX SCANNER', desc: 'Install Scanner Tier 3', check: function (s) { return s.refits.tiers.scanner >= 3; } },
    { id: 'feat-58', cat: 'Refit', name: 'MAX HULL', desc: 'Install Hull Tier 3', check: function (s) { return s.refits.tiers.hull >= 3; } },
    { id: 'feat-59', cat: 'Explore', name: 'RELIC HUNTER', desc: 'Discover a Relic site', check: function (s) { return BOB.SiteMetrics.computeMetrics(s).byTier.Relic >= 1; } },
    { id: 'feat-60', cat: 'Explore', name: 'WONDER SEEKER', desc: 'Discover a Wonder site', check: function (s) { return BOB.SiteMetrics.computeMetrics(s).byTier.Wonder >= 1; } }
  ];

  function listAll() {
    return FEATS;
  }

  BOB.register('FeatsCatalog', {
    listAll: listAll
  });
})(window.BOB);
