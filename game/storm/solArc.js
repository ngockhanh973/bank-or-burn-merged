(function (BOB) {
  'use strict';

  function createSolArc() {
    var sols = [];
    for (var i = 1; i <= 6; i++) {
      sols.push({
        sol: i,
        bankedEnd: 0,
        bankedGain: 0,
        peakChain: 1,
        fogTier: i === 1 ? 1 : Math.min(5, i),
        note: i === 1 ? 'launch' : ''
      });
    }
    return {
      sols: sols,
      recordedFirstBank: false,
      recordedChain4: false,
      recordedChain8: false
    };
  }

  function getEntry(state, sol) {
    var idx = BOB.Math2D.clamp((sol || 1) - 1, 0, 5);
    return state.solArc.sols[idx];
  }

  function addNote(state, sol, note) {
    var entry = getEntry(state, sol);
    if (!entry.note || entry.note === 'launch') {
      entry.note = note;
    } else if (entry.note.indexOf(note) === -1 && entry.note.length < 24) {
      entry.note = entry.note + ' · ' + note;
    }
    entry.bankedEnd = state.banked;
    entry.peakChain = Math.max(entry.peakChain, state.chain.level);
  }

  function recordBank(state, amount) {
    var entry = getEntry(state, state.clock.sol);
    entry.bankedGain += amount;
    entry.bankedEnd = state.banked;
    if (!state.solArc.recordedFirstBank) {
      state.solArc.recordedFirstBank = true;
      entry.note = 'first bank ' + amount;
    } else {
      entry.note = 'banked +' + entry.bankedGain;
    }
  }

  function recordSolMilestone(state, newSol) {
    var prev = getEntry(state, Math.max(1, newSol - 1));
    prev.bankedEnd = state.banked;
    prev.peakChain = Math.max(prev.peakChain, state.chain.level);

    var cur = getEntry(state, newSol);
    cur.bankedEnd = state.banked;
    if (newSol === 3) cur.note = 'fog T3 Merrow';
    if (newSol === 5) cur.note = 'Sablelight lost';
    if (newSol === 6) cur.note = 'Long Dark';
  }

  BOB.register('SolArc', {
    createSolArc: createSolArc,
    addNote: addNote,
    recordBank: recordBank,
    recordSolMilestone: recordSolMilestone
  });
})(window.BOB);
