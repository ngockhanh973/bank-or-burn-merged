// ledgerWiring.js — hooks the ledger into the living game.
// Two mechanisms, both defensive. First, wrappers: bankHold, buyOil and
// buyRefit are wrapped so every bank and every purchase is recorded once,
// and state.banked is restored to the ledger total after each one — so
// even if a shop module subtracts from state.banked, the total cannot
// fall. Second, event subscriptions: find, burnJump, strand, longDark and
// solAdvance are recorded from the event bus, because no wrapper covers
// them. Bank and refitBuy events are deliberately NOT subscribed — the
// wrappers already record those, and recording them twice would be the
// old bug wearing a new coat.
(function registerLedgerWiring(BOB) {
  var handlers = {};

  function offAll() {
    var Events = BOB.Events;
    if (!Events || typeof Events.off !== 'function') return;
    var names = Object.keys(handlers);
    for (var i = 0; i < names.length; i++) {
      try { Events.off(names[i], handlers[names[i]]); } catch (err) { /* off is best-effort */ }
    }
    handlers = {};
  }

  function wrapBankHold() {
    var Banking = BOB.Banking;
    if (!Banking || typeof Banking.bankHold !== 'function' || Banking.bankHold.__ledgerWrapped) return;
    var orig = Banking.bankHold;
    var wrapped = function (state) {
      var before = state.banked || 0;
      var holdBefore = (state.chain && state.chain.totalHoldValue) || 0;
      var ret = orig(state);
      var after = state.banked || 0;
      var delta = after - before;
      var amount = 0;
      if (typeof ret === 'number' && ret > 0) amount = ret;
      else if (delta > 0) amount = delta;
      else if (holdBefore > 0 && (state.chain && (state.chain.level || 0) === 0)) amount = holdBefore;
      if (amount > 0) {
        var dockedId = (state.ship && state.ship.dockedBeaconId) || null;
        var beaconName = dockedId || 'BEACON';
        if (state.beacons && dockedId) {
          for (var bi = 0; bi < state.beacons.length; bi++) {
            if (state.beacons[bi].id === dockedId) { beaconName = state.beacons[bi].name || dockedId; break; }
          }
        }
        BOB.RunLedger.record(state, {
          kind: 'bank',
          source: 'dock',
          amount: amount,
          sol: (state.clock && state.clock.sol) || 1,
          systemId: state.currentSystemId || null,
          beaconId: dockedId,
          beaconName: beaconName,
          label: 'BANKED ' + amount + ' AT ' + beaconName
        });
        if (BOB.SolArc && typeof BOB.SolArc.recordBank === 'function') {
          try { BOB.SolArc.recordBank(state, amount); } catch (err) { /* arc record is best-effort */ }
        }
        if (state.stats) {
          state.stats.maxSingleBank = Math.max(state.stats.maxSingleBank || 0, amount);
        }
      }
      state.banked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : after;
      return ret;
    };
    wrapped.__ledgerWrapped = true;
    Banking.bankHold = wrapped;
  }

  function wrapBuyOil() {
    var OilShop = BOB.OilShop;
    if (!OilShop || typeof OilShop.buyOil !== 'function' || OilShop.buyOil.__ledgerWrapped) return;
    var orig = OilShop.buyOil;
    var wrapped = function (state) {
      var before = state.banked || 0;
      var ret = orig(state);
      var after = state.banked || 0;
      var charged = before - after;
      if (charged > 0 || ret === true || (ret && ret.ok)) {
        var price = charged > 0 ? charged : 25;
        BOB.RunLedger.record(state, {
          kind: 'spend',
          source: 'oil',
          amount: price,
          sol: (state.clock && state.clock.sol) || 1,
          systemId: state.currentSystemId || null,
          label: 'OIL +40 FOR ' + price
        });
      }
      state.banked = (state.runLedger && state.runLedger.totals) ? state.runLedger.totals.bankedTotal : after;
      return ret;
    };
    wrapped.__ledgerWrapped = true;
    OilShop.buyOil = wrapped;
  }

  function wrapBuyRefit() {
    var RefitShop = BOB.RefitShop;
    if (!RefitShop || typeof RefitShop.buyRefit !== 'function' || RefitShop.buyRefit.__ledgerWrapped) return;
    var orig = RefitShop.buyRefit;
    var wrapped = function (state, refitId) {
      var ret = orig(state, refitId);
      if (ret && ret.ok) {
        var already = false;
        var entries = (state.runLedger && state.runLedger.entries) || [];
        for (var i = entries.length - 1; i >= 0; i--) {
          if (entries[i].kind === 'spend' && entries[i].source === 'refit' && entries[i].refitId === refitId) { already = true; break; }
          if (entries[i].kind === 'spend' && entries[i].source !== 'refit') break;
        }
        if (!already) {
          BOB.RunLedger.record(state, {
            kind: 'spend',
            source: 'refit',
            refitId: refitId,
            amount: ret.price || 0,
            sol: (state.clock && state.clock.sol) || 1,
            systemId: state.currentSystemId || null,
            label: 'REFIT: ' + (ret.name || refitId) + ' -' + (ret.price || 0)
          });
        }
      }
      return ret;
    };
    wrapped.__ledgerWrapped = true;
    RefitShop.buyRefit = wrapped;
  }

  function subscribeEvents(state) {
    var Events = BOB.Events;
    if (!Events || typeof Events.on !== 'function') return;
    // A restart creates a NEW state object — the old closures would
    // record the new run's events into the old run's ledger. So every
    // install unsubscribes the previous run's handlers first, then
    // subscribes fresh ones bound to this run's state.
    offAll();
    handlers.find = function (payload) {
      var p = payload || {};
      BOB.RunLedger.record(state, {
        kind: 'find',
        source: 'site',
        amount: 0,
        value: p.value || p.amount || 0,
        chainLevel: p.chainLevel || (state.chain && state.chain.level) || 0,
        fogTier: p.fogTier || currentFogTier(state),
        siteId: p.siteId || null,
        label: 'FIND +' + (p.value || p.amount || 0)
      });
    };
    handlers.burnJump = function (payload) {
      var p = payload || {};
      BOB.RunLedger.record(state, {
        kind: 'burn',
        source: 'jump',
        amount: p.chartsBurned || p.amount || p.cost || 0,
        label: 'JUMP BURN -' + (p.chartsBurned || p.amount || p.cost || 0)
      });
    };
    handlers.strand = function (payload) {
      var p = payload || {};
      BOB.RunLedger.record(state, {
        kind: 'strand',
        source: 'fog',
        amount: 0,
        lostValue: p.lostValue || p.lost || p.amount || 0,
        chainLevel: p.chainLevel || p.brokenLevel || 0,
        fogTier: p.fogTier || currentFogTier(state),
        oilAt: typeof p.oilAt === 'number' ? p.oilAt : ((state.oil && state.oil.current) || 0),
        drySec: typeof p.drySec === 'number' ? p.drySec : undefined,
        systemId: p.systemId || state.currentSystemId || null,
        systemName: p.systemName || null,
        holdCount: typeof p.holdCount === 'number' ? p.holdCount : undefined,
        jumps: typeof p.jumps === 'number' ? p.jumps : undefined,
        sol: (state.clock && state.clock.sol) || 1,
        label: 'STRANDED — LOST ' + (p.lostValue || p.lost || p.amount || 0)
      });
    };
    handlers.longDark = function () {
      BOB.RunLedger.record(state, { kind: 'longdark', source: 'clock', amount: 0, label: 'THE LONG DARK' });
    };
    handlers.solAdvance = function (payload) {
      var p = payload || {};
      BOB.RunLedger.record(state, { kind: 'sol', source: 'clock', amount: 0, sol: p.sol || ((state.clock && state.clock.sol) || 1), label: 'SOL ' + (p.sol || '') });
    };
    var names = Object.keys(handlers);
    for (var i = 0; i < names.length; i++) {
      try { Events.on(names[i], handlers[names[i]]); } catch (err) { /* subscription is best-effort */ }
    }
  }

  function currentFogTier(state) {
    if (!state.systems || !state.currentSystemId) return 1;
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === state.currentSystemId) return state.systems[i].currentFogTier || 1;
    }
    return 1;
  }

  function install(state) {
    BOB.RunLedger.ensureLedger(state);
    wrapBankHold();
    wrapBuyOil();
    wrapBuyRefit();
    subscribeEvents(state);
    return state.runLedger;
  }

  BOB.register('LedgerWiring', {
    install: install,
    wrapBankHold: wrapBankHold,
    wrapBuyOil: wrapBuyOil,
    wrapBuyRefit: wrapBuyRefit
  });
})(window.BOB);
