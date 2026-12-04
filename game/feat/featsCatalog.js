// featsCatalog.js — the 60 feats. A feat pays NOTHING banked: the audit
// of the 951c6e8f base removed the passive +25 banked per feat, because
// feat money was invisible income that broke the debrief's sums — the
// timeline must be banks only, 225+237+284+216+272 = 1,234, with no
// silent +25s hiding inside it. A feat is recognition (toast + count +
// debrief line), never income. A feat is one line of data —
// [id, category, name, code, target, desc] — and the tracker owns the
// check for each code, so the catalogue never runs code of its own.
// Categories: CHAIN, BANK, FOG, EXPLORE, BURN, REFIT, SURVIVE, RIVAL.
(function registerFeatsCatalog(BOB) {
  var REWARD = 0;
  var FEAT_ROWS = [
    ['first-link', 'CHAIN', 'FIRST LINK', 'chain', 2, 'Reach chain x2. The gamble starts here.'],
    ['four-links', 'CHAIN', 'FOUR LINKS', 'chain', 4, 'Reach chain x4. Now it hurts to stop.'],
    ['five-alive', 'CHAIN', 'FIVE ALIVE', 'chain', 5, 'Reach chain x5. The hold is getting heavy.'],
    ['six-deep', 'CHAIN', 'SIX DEEP', 'chain', 6, 'Reach chain x6. Bank soon, or regret it.'],
    ['seven-sins', 'CHAIN', 'SEVEN SINS', 'chain', 7, 'Reach chain x7. The fog took the last runner at x7.'],
    ['eight-enough', 'CHAIN', 'EIGHT IS ENOUGH', 'chain', 8, 'Reach chain x8 — the cap. Nothing pays more.'],
    ['double-eight', 'CHAIN', 'DOUBLE EIGHT', 'chain8twice', 2, 'Reach chain x8 twice in one run.'],
    ['heavy-hold', 'CHAIN', 'HEAVY HOLD', 'hold', 300, 'Hold charts worth 300 or more at once.'],
    ['full-freight', 'CHAIN', 'FULL FREIGHT', 'hold', 500, 'Hold charts worth 500 or more at once.'],
    ['one-dock-500', 'CHAIN', 'ONE DOCK, 500', 'singleBank', 500, 'Bank 500 charts in a single dock.'],
    ['first-bank', 'BANK', 'FIRST BANK', 'banks', 1, 'Bank the hold once. The safest feeling in the shoal.'],
    ['quartermaster', 'BANK', 'QUARTERMASTER', 'banked', 250, 'Bank 250 charts in total.'],
    ['halfway-home', 'BANK', 'HALFWAY HOME', 'banked', 500, 'Bank 500 charts in total. Halfway to Chartmaster.'],
    ['three-quarters', 'BANK', 'THREE QUARTERS', 'banked', 750, 'Bank 750 charts in total.'],
    ['chartmaster', 'BANK', 'CHARTMASTER', 'banked', 1000, 'Bank 1,000 charts. The title is yours.'],
    ['over-the-top', 'BANK', 'OVER THE TOP', 'banked', 1200, 'Bank 1,200 charts in total. Past the line, still flying.'],
    ['five-docks', 'BANK', 'FIVE DOCKS', 'banks', 5, 'Dock and bank five times in one run.'],
    ['ten-docks', 'BANK', 'TEN DOCKS', 'banks', 10, 'Dock and bank ten times in one run.'],
    ['into-the-thick', 'FOG', 'INTO THE THICK', 'fogFind', 3, 'Find something in fog tier 3.'],
    ['hard-fog', 'FOG', 'HARD FOG', 'fogFind', 4, 'Find something in fog tier 4.'],
    ['the-deep', 'FOG', 'THE DEEP', 'fogFind', 5, 'Find something in fog tier 5 — double pay.'],
    ['deep-eight', 'FOG', 'DEEP EIGHT', 'deepEight', 1, 'Score a find at chain x8 in fog tier 5.'],
    ['five-deep', 'FOG', 'FIVE DEEP', 'fogFinds', 5, 'Score five finds in fog tier 5.'],
    ['drift-king', 'FOG', 'DRIFT KING', 'deepestFog', 4, 'Reach fog tier 4 or deeper.'],
    ['wall-dodger', 'FOG', 'WALL DODGER', 'wallDodge', 1, 'Fly a whole sol with the fog wall past 40% of the screen.'],
    ['merrow-early', 'FOG', 'MERROW BEFORE THREE', 'merrowEarly', 1, 'Bank at Merrow before sol 3 brings tier 3 fog.'],
    ['ten-sites', 'EXPLORE', 'TEN SITES', 'sites', 10, 'Harvest 10 sites.'],
    ['twenty-five', 'EXPLORE', 'TWENTY-FIVE', 'sites', 25, 'Harvest 25 sites.'],
    ['forty-sites', 'EXPLORE', 'FORTY SITES', 'sites', 40, 'Harvest 40 sites.'],
    ['sixty-sites', 'EXPLORE', 'SIXTY SITES', 'sites', 60, 'Harvest 60 sites.'],
    ['six-systems', 'EXPLORE', 'SIX SYSTEMS', 'systems', 6, 'Visit 6 different systems.'],
    ['twelve-systems', 'EXPLORE', 'TWELVE SYSTEMS', 'systems', 12, 'Visit 12 different systems.'],
    ['everywhere', 'EXPLORE', 'EVERYWHERE', 'systems', 24, 'Visit all 24 systems in one run.'],
    ['twenty-finds', 'EXPLORE', 'TWENTY FINDS', 'finds', 20, 'Score 20 finds in one run.'],
    ['fifty-finds', 'EXPLORE', 'FIFTY FINDS', 'finds', 50, 'Score 50 finds in one run.'],
    ['first-wonder', 'EXPLORE', 'FIRST WONDER', 'wonder', 1, 'Harvest a Wonder — base 52, before the chain.'],
    ['first-burn', 'BURN', 'FIRST BURN', 'jumps', 1, 'Burn charts to jump once. The map is the fuel.'],
    ['ten-burns', 'BURN', 'TEN BURNS', 'burned', 10, 'Burn 10 charts on jumps in total.'],
    ['twenty-five-burns', 'BURN', 'TWENTY-FIVE BURNS', 'burned', 25, 'Burn 25 charts on jumps in total.'],
    ['fifteen-burns', 'BURN', 'FIFTEEN BURNS', 'burned', 15, 'Burn 15 charts on jumps in total — the audited run burned 15.'],
    ['far-burn', 'BURN', 'FAR BURN', 'farJumps', 1, 'Make one far jump — 3 charts, 0.2 sol, tier 5.'],
    ['three-far', 'BURN', 'THREE FAR BURNS', 'farJumps', 3, 'Make three far jumps in one run.'],
    ['first-refit', 'REFIT', 'FIRST REFIT', 'refits', 1, 'Install your first refit.'],
    ['four-fitted', 'REFIT', 'FOUR FITTED', 'refits', 4, 'Have four refits installed at once.'],
    ['seven-fitted', 'REFIT', 'SEVEN FITTED', 'refits', 7, 'Have seven refits installed at once.'],
    ['fully-fitted', 'REFIT', 'FULLY FITTED', 'refits', 12, 'Install all twelve refits.'],
    ['top-tier', 'REFIT', 'TOP TIER', 'refitTier', 3, 'Install any tier-3 refit.'],
    ['lantern-engine', 'REFIT', 'LANTERN ENGINE', 'engineTier', 3, 'Install the tier-3 Lantern engine.'],
    ['clean-run', 'SURVIVE', 'CLEAN RUN', 'cleanWin', 1, 'Reach Chartmaster without stranding once.'],
    ['back-from-edge', 'SURVIVE', 'BACK FROM THE EDGE', 'strands', 1, 'Strand once — and keep flying anyway.'],
    ['running-on-fumes', 'SURVIVE', 'RUNNING ON FUMES', 'oilEmpty', 1, 'Hit 0 oil and live to tell it.'],
    ['three-topups', 'SURVIVE', 'THREE TOP-UPS', 'oilBought', 120, 'Buy 120 oil at beacons (three top-ups).'],
    ['six-sols', 'SURVIVE', 'SIX SOLS', 'sol', 6, 'Reach sol 6 — the Long Dark itself.'],
    ['last-light', 'SURVIVE', 'LAST LIGHT', 'lastLightBank', 1, 'Bank on sol 6, with the dark already coming.'],
    ['five-hundred-clean', 'SURVIVE', 'FIVE HUNDRED CLEAN', 'cleanBank', 500, 'Bank 500 charts with zero strands.'],
    ['first-past-rival', 'RIVAL', 'FIRST PAST THE RIVAL', 'rivalLead', 1, 'Lead every rival in banked charts at a sol end.'],
    ['beat-them-to-it', 'RIVAL', 'BEAT THEM TO IT', 'rivalSite', 1, 'Harvest a site a rival was racing to.'],
    ['top-of-board', 'RIVAL', 'TOP OF THE BOARD', 'rivalTop', 1, 'Hold first place on the rival board at sol 3 or later.'],
    ['three-down', 'RIVAL', 'THREE DOWN', 'rivalsBeaten', 3, 'Finish a run ahead of all three rivals.'],
    ['chart-runner', 'RIVAL', 'CHART-RUNNER', 'rivalRun', 1, 'Finish a run with rivals in the shoal.']
  ];

  function buildFeat(row) {
    return {
      id: row[0],
      category: row[1],
      name: row[2],
      code: row[3],
      target: row[4],
      desc: row[5],
      reward: REWARD,
      title: row[2],
      hint: row[5]
    };
  }

  var FEATS = FEAT_ROWS.map(buildFeat);
  var BY_ID = {};
  FEATS.forEach(function (feat) { BY_ID[feat.id] = feat; });

  function listAll() {
    return FEATS.slice();
  }

  function getById(id) {
    return BY_ID[id] || null;
  }

  function listByCategory(category) {
    var out = [];
    for (var i = 0; i < FEATS.length; i++) {
      if (FEATS[i].category === category) out.push(FEATS[i]);
    }
    return out;
  }

  BOB.register('FeatsCatalog', {
    listAll: listAll,
    getById: getById,
    listByCategory: listByCategory,
    REWARD_BANKED: REWARD,
    FEAT_COUNT: FEATS.length
  });
})(window.BOB);
