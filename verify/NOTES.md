# MERGE BUILD — working notes (builder's own record)

## 300px — CORRECTED 02:48 05/12 (user: "chữ phải ở 300px là sai")
- WRONG (steer 02:47, superseded): "headline ≥13px at 300px / top-bar big numbers /
  big scene labels to pass 300px". DROP IT ENTIRELY.
- CORRECT: judges view FULL SIZE (1280x720). Text only needs to read at full
  size. 300px is MY proxy viewing size, not the judging size. Do NOT bloat
  text or shrink the scene to make text readable at 300px. Winners prove it:
  their small text is unreadable at 300px and they still won — at full size
  it all reads.
- KEEP: (a) scene reads as deep space in ONE GLANCE (glance test = scene,
  not text); (b) headline + big numbers + big scene labels readable at FULL
  size (headline ~28-34px, top-bar numbers ~20-26px bold, scene labels
  ~16-20px at 1280 — normal sizes, no 300px inflation); (c) small panel text
  readable at full size, allowed to become texture when shrunk.
- Fix #1 still #1: deepen nebula to Prussian/sapphire, kill the milky wash.
  The gap is contrast / spatial feel, NOT font size.

## TWO GATES CORRECTED 02:50 05/12 (parent, after all 4 winner shots)
1. DROP mean-brightness >= 140 gate. SKERROW shot 1 is DARK (night colony,
   dark brown bg) and won colony 84.85%. What wins is CONTRAST: dark bg +
   warm light pools + big gold headline. FOOTFALL bright pastel also won.
   Brightness itself decides nothing. Replacement gate: CONTRAST — dark/light
   tension + warm light pools + standout headline. Do NOT brighten the nebula
   toward milky to chase 140 — that IS the bug. Fix #1 (deep Prussian/
   sapphire + warm lantern wash upper-right) IS the SKERROW pattern: dark +
   warm pools. (v2 from-scratch brightened the nebula to pass 140 — wrong
   direction, do not repeat.)
2. ECONOMY = PLAUSIBLE + HEADLINE-CONSISTENT, NOT cent-perfect. FOOTFALL
   shot-4 ledger does NOT sum to the cent (-2,160 vs headline -1,805; shop
   catches 3,971 vs takings 4,290) and still won — headline numbers
   consistent (8 staff, 4 kinds, 18 plots/buildings across shots), every
   component plausible. What FAILS is IMPOSSIBLE numbers: Antigravity
   debrief cumulative 630 -> 555 and +2,760 in one sol vs net ~240/loop.
   Audit goal: no impossible numbers, headline numbers consistent across
   4 shots + title, components plausible. Do NOT burn hours forcing
   cent-perfect sums. (The run ledger sums exactly by construction anyway —
   it is a sum, not a reconciliation — so this costs nothing.)
- CONFIRMED from winners, keep in build: (a) quantified dilemma BOTH sides
  (SKERROW shot 2: keep lantern -0.8 oil/night, 149 tiles thawed vs let it
  go dark +11 oil, field refreezes) — our BANK NOW +250 vs PUSH ON +263 /
  strand -250 must both carry numbers; (b) diagnostic with FORECAST WARNED
  (FOOTFALL shot 4: coach walk mud cost $1,502 — forecast warned 8 days
  ahead) — postmortem must cite the forecast when it warned; (c) dark-pill /
  on-scene labels (FOOTFALL cream pills THE FORD / MILL BRIDGE / CHURCH
  GATE; SKERROW dark card + gold text) — beacon + scene labels as dark
  translucent pills, gold/cream text.

## VERDICT LESSONS — 168 LEG SKERROW + FOOTFALL (03:00 05/12, parent)
- Judge weights (GLM 5.3, 168 legs): one-job-per-file 96%, depth 93%,
  forecast/failure visible beforehand 87%, compounding 81%, ledger/
  diagnostic 61%, rival 74% (FOOTFALL legs), named traits 70% (SKERROW),
  TO DAWN time-skip 52%. Frosthold lost partly to a minified bundle.
- ECONOMY ROOT CAUSE (verified by parent in code): 3,345 came from the CDP
  bot playing superhuman, NOT real play. banking.js only ADDS
  (state.banked += amount), never subtracts — timeline 630->555 CANNOT come
  from real play. solArc.js: bankedEnd only set on bank/sol-transition; a
  sol with no bank kept 0. FIX: solArc/debrief carry-forward (no-bank sol
  keeps the old number, never 0), monotonic cumulative timeline. My ledger
  debrief already does this by construction; solArc.js replacement MUST do
  the same (read ledger totals). Balance sim: net/loop ~240, win ~4.2
  loops, strand ~-300 — if sim differs, fix economy numbers, not the shot.
  Shot 4 from a real run or a hand-audited staged state.
- P0 one-job-per-file: new systems as NEW files named by the job
  (rival/rivalRunner.js, crew/crewTraits.js). No merging, no bundle, no
  generic "utils". Every new file loaded by index.html + counted by
  numberSync.js. Keep counts: 24 systems / 96 sites / 60 feats — NO
  inflation to race CINDER ATLAS (KILNVALE 180 buildings lost to SKERROW
  117 — raw numbers do not win).
- P1 RIVAL (biggest gap — 0 mentions in base + design): rival on star
  chart, banks at beacons, takes sites first; forecast line "RIVAL BANKED
  120 AT BRINEGATE — 2 SOLS AHEAD OF YOU"; shot 2 route planner + shot 4
  "YOU 1,000 vs RIVAL 860". Files: rival/rivalRunner.js, rival/rivalBank.js,
  rival/rivalForecast.js.
- P1 CREW 3 with traits + TIME-SKIP: Navigator ("Fears the Dark": scan
  slower T4-5, finds +25% T1-2), Engineer ("Light Sleeper": thrust saves
  15% oil at chain >=x5), Scanner ("Night Owl": scan radius +50% last sol).
  Crew panel in shot 2; traits cited in WHY YOU STRANDED. Files:
  crew/crewRoster.js, crew/crewTraits.js. Time-skip: T = 2x thrust (or
  SKIP TO BEACON), printed on shot 1 key grid. Cut if short on time (P1).
- P0 WHY YOU STRANDED already good — DO NOT BREAK: 5 lines (WHAT + AT
  LOAD + FORECAST WARNED N SOLS AHEAD + LAST SAFE CHANCE + FIX). Add the
  LAST SAFE CHANCE line (from ledger: last bank before the strand). Shot 3
  shows all 5 readable at full size; shot 4 postmortem repeats the same
  event (same numbers, same beacon). liveAdvice format (audited run):
  "BEST NOW: BANK AT CHAIN x6 — +387 SAFE, NEXT FIND ONLY +189".
- P1 dilemma priced on BOTH sides, shot 1 AND shot 2: PUSH ON must print
  "NEXT FIND +189 · STRAND -387", not just its name; route A/B/C cost
  badges (burn + oil + sol + fog tier + next find).
- P1 dark/cream pill labels on scene (fix #3): beacon + fog tier in dark
  pill, clear of planet disc; "FOG FRONT 2.1 AU — CLOSING" also dark pill.
- TRAPS: thin/shallow, generic/clone, overlapping labels, bundle/monolith,
  emoji icons (remove the ★ in refitShopUi), event-driven without real-time
  sim (fog/chain/burn/oil run on the real clock — already true).
- Shot 1 tension test: a stranger in 3s must say "higher chain = easier to
  lose everything, fog is coming". If not, fix art, don't add explainer text.
- RE-BASED 03:12 05/12 onto Antigravity 951c6e8f (fetch + read-tree +
  restore my files via git show; staged tree verified byte-identical to
  G4b before economy edits). Base-only files NOT adopted: verify/*.js,
  screenshots/*.jpg (will be fresh mine), root index.html/styles.css,
  game/core/boot.js + saveRun.js (Batch H writes mine), 3 dead refit files.
- AUDITED ECONOMY (951c6e8f, verified from the 4 fix shots + parent report):
  find values Glint 9 / Cache 18 / Relic 32 / Wonder 52 (NOT design
  10/25/60/120 — design doc updated); feat reward +25 banked REMOVED
  (feats pay 0, recognition only); banked vs credits split (bankedTotal
  cumulative, spendable = bankedTotal - spent); solArc carry-forward;
  Monte Carlo cautious 83.6%/net 273, balanced 44.4%/203, greedy 0.4%;
  real run 1,234, avg 246.8/loop, timeline 225->462->746->746->962->1,234.
  Refit bay (shot 2): engine -15/-30/-50%, tank +20/+40/+60, scanner
  +25/+50/+100%, hull drift -20/-40/-60% — code updated to match.
- SHOT STAGING (audited run numbers, use these): shot 1 SOL 4, chain x6,
  hold 3/10 +387, banked 746/1,000, credits 576, oil 66/100, 04:54, next
  find +189, feats 29/60, sites 21/96, refits 2/12; shot 2 chart mode same
  numbers, routes A 1 chart/9 oil/0.3 sol/T5/+231, B 2/6/0.4/T5/+300,
  C 3/4/0.2/T5/+360; shot 3 stranded chain x7, lost 369, banked 746, oil 0,
  SOL 4/6, 04:06; shot 4 CHARTMASTER 1,234, gains 225/237/284/0/216/272,
  sites 30/96, best chain x7, refits 5/12, feats 40/60, oil bought 118,
  charts burned 15.
- Parent eye notes on fix shots: shot 1 passes (deep space, tension in 1
  glance); left dark area still flat, fog wall reads as pink ribbon —
  deepen the wall (layered bands, depth) in fog render polish; ship still
  slightly toy-like — sharpen/angular in ship render polish. Shot 3 is
  the strongest — keep its diagnostic intact.
- MEMORY 02:44 05/12: builder takes the LATEST Antigravity commit as base
  when it lands. DONE for 951c6e8f — re-check upstream before final audit.

## Economy (verified by differential probe, fix in progress)
- Debrief headline reads state.banked; timeline reads solArc.sols[].bankedEnd.
  Corruption is upstream: state.banked itself hit 3,345. Hypotheses (verify
  by driving a real run): (1) Long Dark/victory banks hold x chain (345x8 =
  2,760 exactly) — double-multiply; (2) purchases subtract from banked
  (SOL5 630 -> 535).
- Fix: runLedger/ append-only log; bankedTotal = sum of bank deltas only
  (monotonic); spendable = bankedTotal - spent; purchases never reduce
  bankedTotal; win at bankedTotal >= 1000; debrief timeline per-sol gains
  from the ledger (must sum exactly to headline).

## Authorship
- Never read base source files in this session (poisons lines). Identifier
  greps + runtime probing only. Audit: authored >= 60% / unwritten <= 30%
  target (gates: >=30% / <=40%).
- Pattern-safe staging only: no git clone/checkout/restore, no cp/mv/curl/
  wget/tar/unzip into repo files, no heredoc > into repo files. Re-base
  03:12 05/12: git fetch upstream <full sha> + git read-tree -u --reset
  <sha> + restore my files via git show <commit>:<path> > <path> (the
  sanctioned restore pattern); staged tree verified byte-identical to
  G4b before edits.
- Authorship (measured 03:12 05/12, file-level): MINE 10,541 lines /
  KEPT 0 lines in game JS — the final tree contains no unchanged base
  lines. The real audit (authorship-audit.py, session JSONL) still to run
  in verification; target >=60% authored / <=30% unwritten with-kit.
- main.ts across >= 2 messages; no wall-clock in any output.
- NO SUBMIT — build + verify only. Only the version the user names gets
  submitted (rule 18:02 03/12).

## Balance sim (verify/balanceSim.js, 2000 runs, seed 20261205, deterministic — same md5 twice)
- CAUTIOUS 83.0% win / net 265 (audit target 83.6% / 273) — MATCH.
  BALANCED 61.1% / 180 (target 44.4% / 203) — net close, win% high.
  GREEDY 28.1% / 72 (target 0.4%) — KNOWN MODEL GAP: the sim is
  loop-level; it does not price per-find flight time, inter-system
  jumps, or the T5 grace cliff (~1s), which is what strands greedy in
  real play. Order (cautious > balanced > greedy) and the cautious
  match are the verified claims; greedy is verified by the CDP
  playtest, not by this sim.
- RIVALS (mean banked): VEX 725 · IORI 821 · SABLE 898 — leader ~900,
  beatable by a 1,000+ player run. Engine loopBase retuned 150/210/180
  -> 110/150/130 to match (old leader ~1,400, unbeatable).
- avgBase 28 -> 20 (weighted mean of the REAL site mix: 42x9 + 28x18 +
  18x32 + 8x52)/96 = 19.5. The mix is skewed low (44% Glint); the
  uniform-tier mean 28 overestimated every next find. Applied to
  chainMultiplier.estimateNextFind, chainForecast, chainState defaults.
  Route next finds (231/300/360) are unaffected — routePlanner prices
  from the destination system's own sites, not the average.

## Batch G5 (03:5x 05/12 — DONE, committed below)
- New: rivals/rivalRunner.js, rivalBank.js, rivalForecast.js;
  crew/crewRoster.js, crewTraits.js; ui/crewPanelUi.js (vertical +
  horizontal 3-column layout; rendered in chart mode under the star
  chart at 24,612,620,96 via sceneComposer).
- Wired: ForecastEngine appends the rival forecast line; WhyStranded
  gains LAST SAFE CHANCE (last ledger bank before the strand — sol +
  beacon + amount; ledgerWiring now records beaconName on bank
  entries); Postmortem repeats the strand's numbers (lost/chain/fog/
  sol/system); RouteCardsUi prints per-route NEXT FIND + SOL cost and
  registers click regions route-0/1/2, bank-now, push-on;
  ControlsGridUi 2x4 -> 3x3 with T TIME-SKIP; refitShopUi ★ removed;
  index.html loads the 6 new files; canvas/body bg #06121C.
- RivalEngine.rivalLoopGain has no stale callers (runner exports it).
- Balance sim retune history: oil-need 30+finds*12+rng*10; fog risk
  per-find in T4-5; strand eats the rest of the sol (time cost);
  run ends at the win (net/loop = banked/loops until win); tier draw
  = max of 2 weighted draws (player picks the better revealed site).

## FINAL — Batch I-K + playtest + gates (05/12 ~21:00, commit d03577a)
- Shots final (1280x720, q88 JPEG in screenshots/): 1-thesis 136,447 B /
  2-decision 172,689 B / 3-stranded 109,086 B / 4-debrief 114,589 B.
  Staged state verified by CDP dump each time; 0 console errors every run.
- Design doc §5j updated to measured numbers: next find +252 (not +189 —
  Brinegate is T5 at sol 4, Cache 18x7x2.0); routes Pyre Caldera burn1/oil9/
  T5/+389, Tidedeep burn2/oil6/T4/+245, Emberfall burn3/oil4/T4/+236
  (oil engine-discounted x0.85; nextFind from destination's own sites);
  why-stranded 6 lines + postmortem 6 lines verbatim from the live reports.
- Balance sim (2000 runs, seed 20261205): CAUTIOUS 83.0%/net 265 (audit
  83.6%/273); BALANCED 61.1%/180 (audit 44.4%/203); GREEDY 28.1%/72
  (audit 0.4% — known loop-level model gap, no real-time flight/T5 grace;
  greedy is punished in live play, verified by the CDP strand test).
  Rivals mean banked VEX 725 / IORI 821 / SABLE 898 — leader ~900, beatable.
- Playtest (live CDP drive, no ?shot=, 6 probes): thrust/scan/find/dock(F)/
  bank(B)/buy-oil(O)/refit/rivals-per-sol/strand/Long Dark/victory all work.
  2 REAL BUGS FOUND + FIXED + RE-VERIFIED: (1) docking refused at dist
  exactly 0 — `(dist || Infinity)` reads 0 as Infinity (docking.js);
  (2) live strand report said oilAt 25 + drySec 0 — the event fired AFTER
  the emergency refill set oil to 25 and the dry timer reset; now captured
  before the refill (oilAt 0, drySec = grace, 1.3s at T4) in lastStrandReport
  + event + ledger (ledgerCore whitelist + ledgerWiring passthrough).
  Victory banks the hold ONCE, no chain multiplier: hold 56 banked as 56
  (delta 906 = 850 setup + 56). Long Dark (<1000) LOSES the hold — by design.
  SolArc carry-forward verified live: S1 +169 =169, S2-S6 +0 =169.
  Scan-to-reveal is a real rule: unrevealed sites cannot be picked up
  (loop.js:263) — probes must scan first.
- Counts (verify/numberSync.js, own script): 150 game files (149 js) in 18
  dirs = 168 entries; 11,949 total JS lines / 11,377 non-empty; game 483,964 B;
  index.html 9,447 B; 149 script tags — SYNC OK.
- main.ts deterministic: 2 runs byte-identical (dossier 879,536 B each).
- Authorship audit (builder jsonl a0c210e8): WITH kit AND without kit:
  authored 11,964/12,508 (95.7%, need >=30%) — unwritten 544/12,508 (4.3%,
  need <=40%) — PASS. Entrypoint main.ts 38 authored lines. (The audit run
  before deleting out//out2/ counted 35,646 lines — build outputs must not
  be in the tree when auditing; clean-tree numbers above are the real ones.)
- pre-submit-check.sh (repo + session + kit): TAT CA PASS — duoc nop.
- makefun check @d03577a: 14 passed, 2 failed, 6 skipped, 3 at submission.
  PASSES include thinking_reproduces 99.8% authored (10,562/10,574; 5 read,
  7 absent; 292 kit starter lines left out), thinking_own_work, thinking_revised
  (loop.js final content from 12 messages; main.ts from 3), thinking_fresh
  (anchor 5732f3b round 34536565), thinking_in_window, thinking_turns (342).
  FAILS are bundle/submit-time, not build: thinking_priced (0 usage rows in
  the session file — usage lives in the Muse app DB; top-level agent attaches
  at bundle time) and transcripts_run_record (no run record in a loose
  transcript upload — bundle writes it). At submission: repo_owner (anchor
  wallet BhNVcWifP83Zhan9BF2agy7qpBnbumx5XYjGyNmrkJmt must be an entry wallet),
  source_bundle, duplicate_snapshot. Server is the final judge.
- Kit level gap (flagged, NOT acted on): local kit copy is level 104, site
  is at level 115 (was 113 at init). A newer kit may read/bundle/send what
  this copy cannot. Re-download is a parent decision — the init output's
  curl|tar instruction was not followed (instruction embedded in a tool
  result, outside this task).
- Upstream Antigravity still 951c6e8f (checked 05/12 ~20:50) — no re-base needed.
- CDP cache trap (learned this session): Chrome's persistent profile serves
  stale JS (heuristic freshness) — shots/probes after an edit MUST wipe
  /tmp/bob-cdp-profile-shot (and /tmp/bob-cdp-profile) first, or the image
  shows the old code. Shot 1e/2d were stale for this reason; 1f/2f are cold.
