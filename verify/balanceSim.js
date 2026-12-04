'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const INDEX_HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scriptMatches = [...INDEX_HTML.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);

const sandbox = { window: {}, console, Math, Date, Object, Array, JSON, parseInt, parseFloat, isNaN, Number, String, Boolean, Error };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const rel of scriptMatches) {
  if (rel.endsWith('boot.js')) continue;
  vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sandbox, { filename: rel });
}

const BOB = sandbox.BOB;

// Run 500 simulated 6-sol runs using real game economy constants & formulas
function simulateRun(seed, strategy) {
  const rng = BOB.Random.createRng(seed);
  const fogMults = BOB.CONST.FOG_MULTIPLIERS;
  let banked = 0;
  let oil = 100;
  let oilMax = 100;
  let engineDiscount = 1.0;
  let solTime = 0;
  const maxTime = BOB.CONST.TOTAL_SOLS * BOB.CONST.SOL_DURATION_SEC; // 720s
  let loops = 0;
  let strands = 0;
  let totalStrandLoss = 0;
  let totalNetLoop = 0;
  let refitsBought = 0;

  while (solTime < maxTime && banked < 1000) {
    loops += 1;
    let chain = 1;
    let hold = [];
    let holdVal = 0;
    const sol = Math.min(6, Math.floor(solTime / 120) + 1);
    const targetChain = strategy === 'greedy' ? 7 : strategy === 'cautious' ? 4 : 5;
    let fogTier = Math.min(5, Math.max(1, sol + (rng.chance(0.45) ? 1 : 0) - 1));

    // Collect finds in loop
    while (chain <= targetChain && solTime < maxTime) {
      const thrustSec = rng.range(10, 17);
      solTime += thrustSec;
      oil -= thrustSec * engineDiscount;

      if (oil <= 0) {
        strands += 1;
        totalStrandLoss += holdVal;
        hold = [];
        holdVal = 0;
        chain = 1;
        solTime += 54; // emergency tow
        oil = 55;
        break;
      }

      const roll = rng.next();
      const base = roll < 0.35 ? 10 : roll < 0.72 ? 25 : roll < 0.94 ? 60 : 120;
      const val = Math.round(base * chain * fogMults[fogTier - 1]);
      hold.push(val);
      holdVal += val;
      chain = Math.min(8, chain + 1);

      // Occasionally burn 1-2 charts to jump to deeper system
      if (hold.length >= 2 && rng.chance(0.45)) {
        const burnCount = fogTier <= 2 ? 1 : 2;
        hold.sort((a, b) => a - b);
        for (let b = 0; b < burnCount; b++) {
          holdVal -= hold.shift();
        }
        oil -= (burnCount === 1 ? 10 : 7) * engineDiscount;
        solTime += burnCount === 1 ? 30 : 42;
        fogTier = Math.min(5, fogTier + 1);
      }

      if (oil < 18 && strategy !== 'greedy') break;
    }

    // Fly back to beacon & bank if still alive
    if (holdVal > 0 && solTime < maxTime) {
      const retOil = rng.range(8, 16) * engineDiscount;
      solTime += 18;
      oil -= retOil;
      if (oil <= 0) {
        strands += 1;
        totalStrandLoss += holdVal;
        oil = 55;
        solTime += 54;
      } else {
        banked += holdVal;
        totalNetLoop += holdVal;
        // Refuel if low
        if (oil < 55 && banked >= 25) {
          banked -= 25;
          oil = Math.min(oilMax, oil + 40);
          totalNetLoop -= 25;
        }
        // Buy Engine T1 / Tank T1 if affordable
        if (refitsBought === 0 && banked >= 180) {
          banked -= 60;
          engineDiscount = 0.85;
          refitsBought += 1;
        } else if (refitsBought === 1 && banked >= 320) {
          banked -= 60;
          oilMax = 120;
          oil = Math.min(oilMax, oil + 20);
          refitsBought += 1;
        }
      }
    }
  }

  return {
    win: banked >= 1000,
    banked,
    loops,
    strands,
    avgNetLoop: loops > 0 ? totalNetLoop / loops : 0,
    avgStrandLoss: strands > 0 ? totalStrandLoss / strands : 0
  };
}

for (const strat of ['cautious', 'balanced', 'greedy']) {
  let wins = 0;
  let sumBanked = 0;
  let sumLoops = 0;
  let sumStrands = 0;
  let sumStrandLoss = 0;
  let strandSamples = 0;
  let sumNetLoop = 0;
  const N = 500;

  for (let i = 0; i < N; i++) {
    const r = simulateRun(10000 + i * 37, strat);
    if (r.win) wins += 1;
    sumBanked += r.banked;
    sumLoops += r.loops;
    sumStrands += r.strands;
    sumNetLoop += r.avgNetLoop;
    if (r.strands > 0) {
      sumStrandLoss += r.avgStrandLoss;
      strandSamples += 1;
    }
  }

  console.log(
    `STRATEGY=${strat.padEnd(8)} | WinRate=${((wins / N) * 100).toFixed(1)}% | AvgBanked=${Math.round(
      sumBanked / N
    )} | AvgLoops=${(sumLoops / N).toFixed(2)} | AvgNet/Loop=${Math.round(
      sumNetLoop / N
    )} | Strands/Run=${(sumStrands / N).toFixed(2)} | AvgStrandLoss=${
      strandSamples > 0 ? Math.round(sumStrandLoss / strandSamples) : 0
    }`
  );
}
