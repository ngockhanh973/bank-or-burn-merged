(function (BOB) {
  'use strict';

  function summarizeByCategory(state) {
    var catalog = BOB.FeatsCatalog.listAll();
    var map = Object.create(null);
    for (var i = 0; i < catalog.length; i++) {
      var f = catalog[i];
      if (!map[f.cat]) map[f.cat] = { cat: f.cat, unlocked: 0, total: 0 };
      map[f.cat].total += 1;
      if (state.feats.unlockedMap[f.id]) map[f.cat].unlocked += 1;
    }
    return Object.keys(map).map(function (k) {
      return map[k];
    });
  }

  BOB.register('FeatCategories', {
    summarizeByCategory: summarizeByCategory
  });
})(window.BOB);
