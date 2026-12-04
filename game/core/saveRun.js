// saveRun.js — the profile: what the lantern remembers between runs.
// A tiny record in localStorage, nothing more: the best banked total,
// how many runs finished, the best rank earned, and the sum of every
// banked chart. No timestamps, no dates, no wall-clock anywhere — a
// profile is a tally, and a tally does not need to know what time it
// is. Every call is guarded: if storage is unavailable (a private
// window, a blocked origin), the game plays on with an empty profile
// and never throws.
(function registerSaveRun(BOB) {
  var KEY = 'bank-or-burn-profile-v1';

  function emptyProfile() {
    return {
      bestBanked: 0,
      runsCompleted: 0,
      bestRank: '',
      totalBanked: 0,
      bestChain: 0
    };
  }

  function loadProfile() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return emptyProfile();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return emptyProfile();
      var profile = emptyProfile();
      if (typeof parsed.bestBanked === 'number') profile.bestBanked = parsed.bestBanked;
      if (typeof parsed.runsCompleted === 'number') profile.runsCompleted = parsed.runsCompleted;
      if (typeof parsed.bestRank === 'string') profile.bestRank = parsed.bestRank;
      if (typeof parsed.totalBanked === 'number') profile.totalBanked = parsed.totalBanked;
      if (typeof parsed.bestChain === 'number') profile.bestChain = parsed.bestChain;
      return profile;
    } catch (err) {
      return emptyProfile();
    }
  }

  function saveProfile(profile) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(profile || emptyProfile()));
      return true;
    } catch (err) {
      return false;
    }
  }

  // Record one finished run: the debrief's banked total, its best
  // chain, its rank. The bests only ever rise; the run count and the
  // lifetime total only ever grow. Nothing here reads the clock.
  function recordCompletedRun(state) {
    var profile = loadProfile();
    var banked = 0;
    var bestChain = 0;
    var rank = '';
    if (state) {
      var totals = (state.runLedger && state.runLedger.totals) || null;
      banked = totals ? (totals.bankedTotal || 0) : (state.banked || 0);
      bestChain = (state.stats && state.stats.maxChain) || (state.chain && state.chain.maxLevelReached) || 0;
      if (state.debrief && state.debrief.rank) rank = state.debrief.rank;
    }
    profile.runsCompleted += 1;
    profile.totalBanked += banked;
    if (banked > profile.bestBanked) profile.bestBanked = banked;
    if (bestChain > profile.bestChain) profile.bestChain = bestChain;
    if (rank && (!profile.bestRank || rank === 'CHARTMASTER')) profile.bestRank = rank;
    saveProfile(profile);
    return profile;
  }

  BOB.register('SaveRun', {
    loadProfile: loadProfile,
    saveProfile: saveProfile,
    recordCompletedRun: recordCompletedRun,
    emptyProfile: emptyProfile
  });
})(window.BOB);
