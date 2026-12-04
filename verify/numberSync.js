'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const GAME_DIR = path.join(ROOT, 'game');
const INDEX_HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function walkJs(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

// 1. Verify every game/*.js file is loaded in index.html and every script tag exists
const allGameJs = walkJs(GAME_DIR).map((f) => path.relative(ROOT, f).replace(/\\/g, '/'));
const scriptMatches = [...INDEX_HTML.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);

const missingInHtml = allGameJs.filter((f) => !scriptMatches.includes(f));
const missingOnDisk = scriptMatches.filter((f) => !fs.existsSync(path.join(ROOT, f)));

if (missingInHtml.length > 0) {
  throw new Error('JS files not included in index.html: ' + missingInHtml.join(', '));
}
if (missingOnDisk.length > 0) {
  throw new Error('Scripts in index.html missing on disk: ' + missingOnDisk.join(', '));
}

// 2. Load non-DOM game logic scripts in a Node VM sandbox and verify exact counts
const sandbox = {
  window: {},
  console,
  Math,
  Date,
  Object,
  Array,
  JSON,
  parseInt,
  parseFloat,
  isNaN,
  Number,
  String,
  Boolean,
  Error
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const rel of scriptMatches) {
  if (rel.endsWith('boot.js')) continue; // skip DOM auto-boot
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(src, sandbox, { filename: rel });
}

const BOB = sandbox.BOB;
const systems = BOB.SystemsCatalog.createRunSystems();
const rng = BOB.Random.createRng(20261205);
const sites = BOB.SitesCatalog.createRunSites(systems, rng);
const feats = BOB.FeatsCatalog.listAll();
const findKinds = BOB.FindKinds.listAll();
const refits = BOB.RefitCatalog.listAll();
const fogTiers = BOB.FogTiers.listTiers();
const beacons = BOB.BeaconData.listBeacons();

const checks = [
  ['systems', systems.length, 24],
  ['sites', sites.length, 96],
  ['feats', feats.length, 60],
  ['findKinds', findKinds.length, 18],
  ['refits', refits.length, 12],
  ['fogTiers', fogTiers.length, 5],
  ['beacons', beacons.length, 6],
  ['sols', BOB.CONST.TOTAL_SOLS, 6],
  ['chainMax', BOB.CONST.CHAIN_MAX, 8],
  ['targetBanked', BOB.CONST.TARGET_BANKED, 1000],
  ['oilMax', BOB.CONST.OIL_BASE_MAX, 100]
];

let failed = false;
for (const [name, actual, expected] of checks) {
  const ok = actual === expected;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: actual=${actual} expected=${expected}`);
  if (!ok) failed = true;
}

// Count real lines
let totalLines = 0;
let nonEmptyLines = 0;
for (const rel of allGameJs) {
  const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split(/\r?\n/);
  totalLines += lines.length;
  nonEmptyLines += lines.filter((l) => l.trim().length > 0).length;
}

console.log(`GAME FILES: ${allGameJs.length} | TOTAL LINES: ${totalLines} | NON-EMPTY LINES: ${nonEmptyLines}`);
if (allGameJs.length < 120 || allGameJs.length > 160) {
  throw new Error(`File count out of range 120-160: ${allGameJs.length}`);
}
if (totalLines < 6000) {
  throw new Error(`Line count below 6,000 floor: ${totalLines}`);
}
if (failed) {
  process.exit(1);
}
console.log('ALL NUMBER SYNC & CODE STRUCTURE CHECKS PASSED.');
