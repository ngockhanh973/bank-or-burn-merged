# BANK OR BURN

**Burn charts to fly, chain finds x8, bank 1,000 or lose it all.**

A space exploration game for the make.fun best-space-exploration-game bounty. You fly the LV "PALE LANTERN" through 24 systems and 96 sites, chaining finds to multiply their value — and every chart you burn to jump, every sol the fog advances, and every drop of oil you spend is a decision about whether the hold comes home.

## The one rule

Finds pay `base × chain × fog`. A chain of x8 in fog tier 5 pays 16× a lone Glint. But a strand — oil at zero with a chain in the hold — loses the whole hold. Bank at a lit beacon to keep it. Win by banking 1,000 before the Long Dark at the end of sol 6.

## Play

- **W / ↑** thrust · **A D** turn · **S / ↓** brake · **SPACE** scan
- **F** dock at a lit beacon · **B** bank the hold · **M** star chart
- **1–3** jump a route (burns charts from the hold, lowest first)
- **T** time-skip (2× thrust) · **P / Esc** pause · **R** new run

At a docked beacon: **BANK** takes the hold home safe; **BUY OIL** trades 25 spendable for 40 oil; the refit bay sells 12 refits (engine / tank / scanner / hull, 60 / 150 / 300).

## Systems

- **Rivals** — VEX MARLOWE (cautious), IORI KETT (gambler), SABLE QUILL (ghost) race the same shoal, bank at beacons, and take sites before you. The forecast tells you when one banks ahead of you.
- **Crew** — Navigator ILEEN ("Fears the Dark": +25% finds in fog T1–T2, slower scans in T4–T5), Engineer BORIN ("Light Sleeper": −15% thrust oil at chain ≥x5), Scanner YUSUF ("Night Owl": +50% scan radius on the last sol).
- **Storms** — one per sol (Ember Rain, Fog Surge, Lantern Flare, Dead Calm, the Long Dark), each changing fog tiers and the wall.
- **Economy** — banked is cumulative and never falls; spendable is banked minus spent. Feats pay nothing (recognition only). The debrief timeline is the ledger, and it sums to the headline.

## Run it

```
node serve.ts          # http://localhost:8080
```

Add `?shot=1..4` to stage a screenshot state, or `?seed=12345` for a fixed run. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the submission to `out/`.

## Shots

1. The thesis — SOL 4, chain x6, hold 387 at risk, banked 746/1,000.
2. The decision — routes, dilemma, forecast, refit bay, crew.
3. Stranded — chain x7 broken, 369 lost, WHY YOU STRANDED.
4. The debrief — CHARTMASTER, 1,234 banked, timeline sums to the headline.
