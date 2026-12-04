// namespace.js — the one global: window.BOB, and how modules join it.
// Every module in the game is a plain script that ends with
// BOB.register('Name', { ... }). This file creates the global before
// any of them load: a registry (_modules), the register function that
// fills it and also sets BOB.Name for direct access, a get for
// lookups, a listModules for the boot check, and assertModules so the
// boot can fail loudly when a module the game needs did not load.
// Nothing else lives here — no game logic, no state, just the table
// every module signs into.
(function createNamespace(global) {
  var modules = {};

  function register(name, api) {
    modules[name] = api;
    global.BOB[name] = api;
    return api;
  }

  function get(name) {
    return modules[name] || null;
  }

  function listModules() {
    return Object.keys(modules).sort();
  }

  function assertModules(names) {
    var missing = [];
    for (var i = 0; i < names.length; i++) {
      if (!modules[names[i]]) missing.push(names[i]);
    }
    if (missing.length) {
      throw new Error('BOB modules missing: ' + missing.join(', '));
    }
    return true;
  }

  global.BOB = {
    _modules: modules,
    register: register,
    get: get,
    listModules: listModules,
    assertModules: assertModules,
    META: { name: 'BANK OR BURN', version: 'merged-1' }
  };
})(window);
