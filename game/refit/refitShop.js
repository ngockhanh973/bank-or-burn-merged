(function (BOB) {
  'use strict';

  function buyRefit(state, refitId) {
    var def = BOB.RefitCatalog.getById(refitId);
    if (!def) return { ok: false, reason: 'UNKNOWN REFIT' };

    var status = BOB.RefitState.getStatusForRefit(state.refits, def, state.banked);
    if (status === 'installed') return { ok: false, reason: 'ALREADY INSTALLED' };
    if (status === 'locked') return { ok: false, reason: 'INSTALL T' + (def.tier - 1) + ' FIRST' };
    if (state.banked < def.price) return { ok: false, reason: 'NEED ' + def.price + ' BANKED' };

    state.banked -= def.price;
    state.refits.tiers[def.line] = def.tier;
    state.refits.installedIds.push(def.id);

    BOB.RefitHistory.record(state.refits, def, state.clock.sol, state.banked);
    BOB.OilTank.syncCapacity(state.oil, state.refits, def.line === 'tank');

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: BOB.GameState.getSystemById(state, state.currentSystemId).name,
      text: 'S' + state.clock.sol + ' Installed ' + def.name + ' (' + def.effectLabel + ')',
      type: 'refit'
    });

    BOB.Events.emit('refitBuy', {
      state: state,
      refit: def,
      installedCount: state.refits.installedIds.length
    });

    return { ok: true, refit: def };
  }

  function listAllWithStatus(state) {
    var all = BOB.RefitCatalog.listAll();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var def = all[i];
      out.push({
        def: def,
        status: BOB.RefitState.getStatusForRefit(state.refits, def, state.banked)
      });
    }
    return out;
  }

  function buyHotkeyTier(state, slotIdx) {
    var all = listAllWithStatus(state);
    var buyable = [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].status === 'buyable') {
        buyable.push(all[i].def);
      }
    }
    if (buyable[slotIdx]) {
      return buyRefit(state, buyable[slotIdx].id);
    }
    return { ok: false, reason: 'NO AFFORDABLE REFIT IN SLOT' };
  }

  BOB.register('RefitShop', {
    buyRefit: buyRefit,
    listAllWithStatus: listAllWithStatus,
    buyHotkeyTier: buyHotkeyTier
  });
})(window.BOB);
