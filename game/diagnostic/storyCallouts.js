// storyCallouts.js — the story: what the fog says, when it matters.
// The shoal has a story, and the story is told in callouts, not
// paragraphs: the banner at the start ("The fog took the last runner
// at chain x7. — Don't be the next."), the line when a beacon is
// threatened ("Velvetfall's lamp is flickering. One sol left."), the
// line when the chain reaches 7 ("x7 — the fog took the last runner
// here."), the line when the Long Dark comes. The callouts are the
// world's voice; they never explain the mechanics, they only warn.
(function registerStoryCallouts(BOB) {
  function banner(state) {
    if (state.storyBanner) return state.storyBanner;
    return 'The fog took the last runner at chain x7. — Don\'t be the next.';
  }

  function calloutsFor(state) {
    var out = [];
    var chain = state.chain || {};
    var sol = (state.clock && state.clock.sol) || 1;
    if ((chain.level || 0) >= 7) {
      out.push({ kind: 'chain', line: 'CHAIN x7 — THE FOG TOOK THE LAST RUNNER HERE.' });
    } else if ((chain.level || 0) >= 4) {
      out.push({ kind: 'chain', line: 'CHAIN x' + (chain.level || 0) + ' — THE HOLD IS WORTH MORE THAN THE SHIP.' });
    }
    var nextDoom = BOB.BeaconDoom ? BOB.BeaconDoom.nextDoom(state) : null;
    if (nextDoom && nextDoom.inSols <= 1) {
      out.push({ kind: 'doom', line: nextDoom.name.toUpperCase() + '\'S LAMP IS FLICKERING. ' + nextDoom.inSols + ' SOL LEFT.' });
    }
    if (sol >= 6) {
      out.push({ kind: 'dark', line: 'SOL 6 — THE LONG DARK IS COMING. BANK WHAT YOU HOLD.' });
    }
    if ((state.oil && state.oil.current || 0) <= 10 && (chain.level || 0) > 0) {
      out.push({ kind: 'oil', line: 'OIL CRITICAL — THE CHAIN IS ONE DRY SECOND FROM BURNING.' });
    }
    return out;
  }

  BOB.register('StoryCallouts', {
    banner: banner,
    calloutsFor: calloutsFor
  });
})(window.BOB);
