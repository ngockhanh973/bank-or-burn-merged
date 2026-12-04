# BANK OR BURN — Antigravity Base

> **BASE ONLY — NEVER SUBMIT DIRECTLY.** Built as the clean pure-Canvas foundation for bounty `best-space-exploration-game-20261204-1200`.

**BANK OR BURN — burn charts to fly, chain finds x8, bank 1,000 or lose it all: 24 systems · 96 sites · 60 feats.**

## Play
- Open `index.html` directly in any modern browser, or serve the folder with any static HTTP server (no build step, zero external libraries).
- Controls: `W` Thrust · `A/D` Turn · `S` Brake · `Space` Scan Ping · `F` Dock / Cast Off · `M` Star Chart / Route Planner · `1–3` Buy Refit · `P` Pause · `R` New Run · `Click` Plot Course.

## Architecture
- `game/` — 135 single-responsibility pure Canvas 2D JavaScript modules across `core/`, `chain/`, `burn/`, `oil/`, `fog/`, `beacon/`, `refit/`, `find/`, `feat/`, `storm/`, `diagnostic/`, `entities/`, `render/`, `ui/`, and `audio/`.
- `verify/` — Automated verification scripts (`numberSync.js`, `balanceSim.js`, `playtestCdp.js`, `shotCheck.js`).
- `screenshots/` — 4 real 1280×720 screenshots captured from the running game (`1-thesis.jpg`, `2-decision.jpg`, `3-stranded.jpg`, `4-debrief.jpg`).

## Verification
```bash
node verify/numberSync.js
node verify/balanceSim.js
node verify/playtestCdp.js
node verify/shotCheck.js
```
