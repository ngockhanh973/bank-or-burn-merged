(function (BOB) {
  'use strict';

  var CALLOUTS = [
    'The fog took the last runner at chain x7. — Don\'t be the next.',
    'Every chart you burn buys distance from the Long Dark.',
    'Beacons do not wait for greedy hulls.',
    'Tier-5 relics pay double — and claim half the fleet.',
    'Saltspire burns last. Everything outside it is borrowed time.'
  ];

  function getOpeningCallout() {
    return CALLOUTS[0];
  }

  function getCalloutForState(state) {
    if (state.storyBanner) return state.storyBanner;
    if (state.chain.level >= 5) return CALLOUTS[0];
    if (state.clock.sol >= 5) return CALLOUTS[4];
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    if (sys.currentFogTier >= 4) return CALLOUTS[3];
    return CALLOUTS[state.clock.sol % CALLOUTS.length];
  }

  BOB.register('StoryCallouts', {
    getOpeningCallout: getOpeningCallout,
    getCalloutForState: getCalloutForState
  });
})(window.BOB);
