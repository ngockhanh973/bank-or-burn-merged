(function (BOB) {
  'use strict';

  var STORAGE_KEY = 'bank_or_burn_save_v1';

  function defaultProfile() {
    return {
      bestBanked: 0,
      bestChain: 1,
      runsCompleted: 0,
      chartmasterWins: 0,
      unlockedFeatIds: [],
      lastRuns: []
    };
  }

  function loadProfile() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProfile();
      var parsed = JSON.parse(raw);
      var base = defaultProfile();
      for (var k in parsed) {
        if (Object.prototype.hasOwnProperty.call(base, k)) {
          base[k] = parsed[k];
        }
      }
      return base;
    } catch (err) {
      return defaultProfile();
    }
  }

  function saveProfile(profile) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  function recordCompletedRun(debrief) {
    var profile = loadProfile();
    var isNewBest = debrief.banked > profile.bestBanked;
    if (isNewBest) profile.bestBanked = debrief.banked;
    if (debrief.bestChain > profile.bestChain) profile.bestChain = debrief.bestChain;
    profile.runsCompleted += 1;
    if (debrief.victory) profile.chartmasterWins += 1;

    if (debrief.unlockedFeatIds && debrief.unlockedFeatIds.length) {
      var set = Object.create(null);
      for (var i = 0; i < profile.unlockedFeatIds.length; i++) {
        set[profile.unlockedFeatIds[i]] = true;
      }
      for (var j = 0; j < debrief.unlockedFeatIds.length; j++) {
        set[debrief.unlockedFeatIds[j]] = true;
      }
      profile.unlockedFeatIds = Object.keys(set);
    }

    profile.lastRuns.unshift({
      banked: debrief.banked,
      rank: debrief.rank,
      sols: debrief.sols,
      sites: debrief.sitesFound,
      bestChain: debrief.bestChain,
      victory: debrief.victory
    });
    if (profile.lastRuns.length > 8) {
      profile.lastRuns.length = 8;
    }

    saveProfile(profile);
    return { profile: profile, isNewBest: isNewBest };
  }

  BOB.register('SaveRun', {
    loadProfile: loadProfile,
    saveProfile: saveProfile,
    recordCompletedRun: recordCompletedRun
  });
})(window.BOB);
