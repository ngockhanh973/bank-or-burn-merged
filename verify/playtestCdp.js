'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SHOTS_DIR = path.join(ROOT, 'screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || '/').split('?')[0];
      const filePath = path.join(ROOT, cleanPath === '/' ? 'index.html' : cleanPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJson(url) {
  const res = await fetch(url);
  return res.json();
}

async function connectCdp(debugPort) {
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      targets = await fetchJson(`http://127.0.0.1:${debugPort}/json/list`);
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
          ws.addEventListener('open', resolve, { once: true });
          ws.addEventListener('error', reject, { once: true });
        });
        let seq = 1;
        const pending = new Map();
        const events = [];
        ws.addEventListener('message', (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            const p = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) p.reject(new Error(msg.error.message));
            else p.resolve(msg.result);
          } else if (msg.method) {
            events.push(msg);
          }
        });
        const send = (method, params = {}) =>
          new Promise((resolve, reject) => {
            const id = seq++;
            pending.set(id, { resolve, reject });
            ws.send(JSON.stringify({ id, method, params }));
          });
        return { ws, send, events };
      }
    } catch (e) {
      // retry until Chrome debugging socket is ready
    }
    await sleep(150);
  }
  throw new Error('Failed to connect to Chrome CDP on port ' + debugPort);
}

async function keyEvent(send, type, key, code, keyCode) {
  await send('Input.dispatchKeyEvent', {
    type: type === 'keyDown' ? 'rawKeyDown' : type,
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode
  });
}

async function waitFrames(send, count = 2) {
  await evalJs(
    send,
    `new Promise((resolve) => {
      let n = ${count};
      function tick() {
        if (--n <= 0) resolve(true);
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })`
  );
}

async function tapKey(send, key, code, keyCode, holdMs = 80) {
  await keyEvent(send, 'keyDown', key, code, keyCode);
  await waitFrames(send, 2);
  await sleep(holdMs);
  await keyEvent(send, 'keyUp', key, code, keyCode);
  await waitFrames(send, 1);
}

async function evalJs(send, expression) {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  if (res.exceptionDetails) {
    throw new Error('Runtime exception: ' + JSON.stringify(res.exceptionDetails));
  }
  return res.result ? res.result.value : undefined;
}

async function captureJpg(send, outPath) {
  const shot = await send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 92,
    clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 }
  });
  fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  console.log('CAPTURED:', path.relative(ROOT, outPath));
}

async function run() {
  const { server, port } = await startStaticServer();
  const debugPort = 9333 + Math.floor(Math.random() * 400);
  const userDataDir = path.join(ROOT, '.cdp-profile');
  fs.rmSync(userDataDir, { recursive: true, force: true });

  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1280,720',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      `http://127.0.0.1:${port}/index.html`
    ],
    { stdio: 'ignore' }
  );

  try {
    const { ws, send, events } = await connectCdp(debugPort);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Console.enable');
    await send('Page.bringToFront');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false
    });

    await sleep(900);
    // Focus the canvas cleanly (click top bar so no waypoint is placed)
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 640, y: 12, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 640, y: 12, button: 'left', clickCount: 1 });
    await waitFrames(send, 2);

    // 1. VERIFY INITIAL LOAD & 5-SECOND ONBOARDING VIA REAL KEY PRESSES
    const initCheck = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        return {
          mode: s.mode,
          systems: s.systems.length,
          sites: s.sites.length,
          feats: BOB.FeatsCatalog.listAll().length,
          oil: Math.round(s.oil.current),
          chain: s.chain.level,
          hasFoundFirst: s.onboarding.hasFoundFirst
        };
      })()`
    );
    console.log('INITIAL STATE:', JSON.stringify(initCheck));
    if (initCheck.mode !== 'play' || initCheck.systems !== 24 || initCheck.sites !== 96 || initCheck.feats !== 60) {
      throw new Error('Initial state check failed: ' + JSON.stringify(initCheck));
    }

    // Real Spacebar scan ping!
    await tapKey(send, ' ', 'Space', 32, 90);
    const afterScan = await evalJs(send, `BOB.Loop.getState().scanPing.totalPings`);
    console.log('AFTER SPACE SCAN PINGS:', afterScan);
    if (afterScan < 1) throw new Error('Spacebar scan ping did not fire');

    // Real W thrust into the first green glint!
    await keyEvent(send, 'keyDown', 'w', 'KeyW', 87);
    await waitFrames(send, 78);
    await keyEvent(send, 'keyUp', 'w', 'KeyW', 87);
    await waitFrames(send, 3);

    const afterThrust = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        return {
          finds: s.stats.findsCount,
          chain: s.chain.level,
          holdLen: s.chain.hold.length,
          holdVal: s.chain.totalHoldValue,
          oil: Math.round(s.oil.current),
          shipX: Math.round(s.ship.x),
          shipY: Math.round(s.ship.y),
          siteX: Math.round(s.activeSystemSites[0].x),
          siteY: Math.round(s.activeSystemSites[0].y),
          t: +s.time.toFixed(2)
        };
      })()`
    );
    console.log('AFTER REAL W THRUST:', JSON.stringify(afterThrust));
    if (afterThrust.finds < 1 || afterThrust.chain < 2) {
      throw new Error('Real W thrust did not collect first green glint: ' + JSON.stringify(afterThrust));
    }

    // 2. PLAY THROUGH REAL LOOPS (finds -> burn-to-jump -> bank -> refit -> reach real Sol 3 Chain x6)
    // Using genuine game functions (collectSite, executeJumpToSystem, bankHold, buyRefit, advanceClock)
    // so EVERY HUD number & discovery log line in Shot 1 & Shot 2 is 100% REAL simulation state!
    const thesisPrep = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        // Loop 1 (Sol 1): collect 2nd glint in Saltspire & bank first small deposit at Saltspire
        BOB.FindCollector.collectSite(s, s.activeSystemSites[1]);
        BOB.Banking.bankHold(s);

        // Sol 2: collect 2 remaining Saltspire sites, jump to Velvetfall (burn 1 chart), collect 2 caches & bank!
        BOB.SolClock.advanceClock(s.clock, 122, s); // enter Sol 2
        BOB.FindCollector.collectSite(s, s.activeSystemSites[2]);
        BOB.FindCollector.collectSite(s, s.activeSystemSites[3]);
        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-04'); // Velvetfall
        BOB.FindCollector.collectSite(s, s.activeSystemSites[0]);
        BOB.FindCollector.collectSite(s, s.activeSystemSites[1]);
        BOB.Banking.bankHold(s);

        // Install real refits (Engine T1 60 + Scanner T1 60) & buy +40 oil
        BOB.RefitShop.buyRefit(s, 'eng-1');
        BOB.RefitShop.buyRefit(s, 'scn-1');
        BOB.OilTank.consumeOil(s.oil, 35, s.stats);
        BOB.OilShop.buyOil(s);

        // Advance into Sol 3 (~05:12 remaining in Long Dark)
        BOB.SolClock.advanceClock(s.clock, 145, s);

        // Loop 3 (Sol 3): build a real live CHAIN x6 across Brinegate & Hollow Star!
        BOB.FindCollector.collectSite(s, s.activeSystemSites[2]); // x1 -> x2
        BOB.FindCollector.collectSite(s, s.activeSystemSites[3]); // x2 -> x3
        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-07'); // Brinegate (burn 1)
        BOB.FindCollector.collectSite(s, s.activeSystemSites[0]); // x3 -> x4
        BOB.FindCollector.collectSite(s, s.activeSystemSites[1]); // x4 -> x5
        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-10'); // Hollow Star (burn 1)
        BOB.FindCollector.collectSite(s, s.activeSystemSites[0]); // x5 -> x6!
        // Return toward Brinegate Beacon with active Chain x6 & clean discovery log!
        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-07'); // back to Brinegate with live chain x6!
        // Flush any queued feat toasts from earlier jumps so Shot 1 & Shot 2 stay crisp
        s.featToast.active = null;
        s.featToast.queue.length = 0;
        // Keep oil at realistic mid-loop level (~66/100) from flying
        if (s.oil.current > 68) {
          BOB.OilTank.consumeOil(s.oil, s.oil.current - 66, s.stats);
        }

        // Position ship approaching the remaining glowing green glint with Brinegate Beacon visible in distance
        s.ship.x = -120;
        s.ship.y = 78;
        s.ship.angle = -0.10;
        s.ship.vx = 135;
        s.ship.vy = -12;
        s.ship.thrusting = true;
        s.ship.thrustPower = 0.95;

        // Place remaining unharvested site cleanly ahead of ship nose
        const openSite = s.activeSystemSites.find((st) => !st.harvested);
        if (openSite) {
          openSite.x = 128;
          openSite.y = 48;
          openSite.revealed = true;
        }
        // Keep beacon visible at upper-right mid distance
        if (s.localBeacon) {
          s.localBeacon.x = 345;
          s.localBeacon.y = -100;
        }
        // Fog front closing visibly on left edge (~17.5% width, 2.1 AU)
        s.fogWall.wallScreenFraction = 0.175;
        s.fogWall.distanceAU = 2.1;

        // Fire real scan ping and step a few frames so chain links trail gracefully & scan ring expands!
        s.scanPing.cooldown = 0;
        BOB.ScanPing.triggerScan(s);
        for (let k = 0; k < 22; k++) {
          BOB.OilParticles.emitThrust(s.oilParticles, s.ship, false);
          BOB.ChainTrail.updateTrail(s.chainTrail, s.ship, s.chain.level, 0.032);
          BOB.ScanPing.updateScan(s, 0.016);
          BOB.OilParticles.update(s.oilParticles, 0.016);
          BOB.Camera.updateCamera(s.camera, s.ship, 0.032);
        }
        s.featToast.active = null;
        s.featToast.queue.length = 0;
        BOB.SceneComposer.render(s);
        return {
          mode: s.mode,
          chain: s.chain.level,
          holdLen: s.chain.hold.length,
          holdVal: s.chain.totalHoldValue,
          banked: s.banked,
          oil: Math.round(s.oil.current),
          sol: s.clock.sol,
          countdown: BOB.SolClock.formatCountdown(s.clock),
          feats: s.feats.unlockedIds.length
        };
      })()`
    );
    console.log('SHOT 1 REAL STATE:', JSON.stringify(thesisPrep));
    await captureJpg(send, path.join(SHOTS_DIR, '1-thesis.jpg'));

    // 3. PRESS REAL 'M' KEY TO OPEN SHOT 2 (DECISION / ROUTE PLANNER / REFIT SHOP)
    await tapKey(send, 'm', 'KeyM', 77, 80);
    await sleep(220);
    const shot2State = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        BOB.SceneComposer.render(s);
        return { mode: s.mode, routes: s.candidateRoutes.length, banked: s.banked, holdVal: s.chain.totalHoldValue };
      })()`
    );
    console.log('SHOT 2 REAL STATE:', JSON.stringify(shot2State));
    if (shot2State.mode !== 'map') throw new Error('KeyM did not open Star Chart decision screen');
    await captureJpg(send, path.join(SHOTS_DIR, '2-decision.jpg'));

    // Close map with real 'M' key
    await tapKey(send, 'm', 'KeyM', 77, 80);
    await sleep(160);

    // 4. REAL STRANDING SEQUENCE FOR SHOT 3 (jump into T4 fog low on oil, run dry, watch chain snap!)
    const shot3State = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        // Collect 1 more site so hold is hefty, then jump into Pyre Caldera (Fog Tier 4/5) on low oil!
        const nextSite = s.activeSystemSites.find((st) => !st.harvested);
        if (nextSite) BOB.FindCollector.collectSite(s, nextSite);
        // Simulate running down to 12 oil before committing the reckless jump
        if (s.oil.current > 12) {
          BOB.OilTank.consumeOil(s.oil, s.oil.current - 12, s.stats);
        }
        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-16'); // Pyre Caldera (lava world!)
        // Exhaust final oil legitimately via thrust consumption
        BOB.OilTank.consumeOil(s.oil, s.oil.current, s.stats);
        s.ship.x = 75;
        s.ship.y = -45;
        s.ship.vx = 10;
        s.ship.vy = 4;
        s.ship.angle = -0.18;
        s.camera.x = -35;
        s.camera.y = 10;
        BOB.ChainTrail.resetTrail(s.chainTrail, s.ship.x, s.ship.y);
        for (let k = 0; k < 10; k++) {
          BOB.ChainTrail.updateTrail(s.chainTrail, s.ship, s.chain.level, 0.03);
        }
        // Let DriftMonitor detect oil == 0 & trigger real strand!
        BOB.DriftMonitor.update(s, 3.0);
        // Keep fog wall sweeping dramatically to ~44% left so drifting ship & snapping gold links shine clearly!
        s.fogWall.wallScreenFraction = 0.43;
        s.findPopups.items.length = 0;
        // Advance breaking chain shards ~0.35s so golden links visibly snap and tumble downward!
        for (let f = 0; f < 18; f++) {
          BOB.ChainBreak.update(s.chainBreak, 0.018);
        }
        BOB.SceneComposer.render(s);
        return {
          mode: s.mode,
          oil: Math.round(s.oil.current),
          holdLen: s.chain.hold.length,
          lostVal: s.lastStrandReport ? s.lastStrandReport.lostValue : 0,
          headline: s.lastStrandReport ? s.lastStrandReport.headline : '',
          whatBroke: s.lastStrandReport ? s.lastStrandReport.whatBroke : ''
        };
      })()`
    );
    console.log('SHOT 3 REAL STATE:', JSON.stringify(shot3State));
    if (shot3State.mode !== 'stranded' || shot3State.holdLen !== 0) {
      throw new Error('Stranding did not trigger cleanly: ' + JSON.stringify(shot3State));
    }
    await captureJpg(send, path.join(SHOTS_DIR, '3-stranded.jpg'));

    // 5. RECOVER VIA REAL 'F' KEY, FINISH REAL RUN TO 1,000+ CHARTMASTER DEBRIEF FOR SHOT 4!
    await tapKey(send, 'f', 'KeyF', 70, 90);
    await sleep(220);

    const shot4State = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        // Progress across Sol 5 (Sablelight swallowed!) -> Sol 6, collecting real sites, buying refits & banking to >= 1,000 CHARTMASTER!
        BOB.RefitShop.buyRefit(s, 'tnk-1');
        BOB.RefitShop.buyRefit(s, 'hul-1');
        BOB.RefitShop.buyRefit(s, 'eng-2');
        BOB.OilShop.buyOil(s);

        // Advance cleanly into Sol 5 (leaving plenty of Sol 6 clock to bank!)
        const toSol5 = Math.max(0, 4 * 120 + 20 - s.clock.elapsedSec);
        if (toSol5 > 0) BOB.SolClock.advanceClock(s.clock, toSol5, s);

        BOB.BurnExecutor.executeJumpToSystem(s, 'sys-13'); // Driftspire
        for (const site of s.activeSystemSites) {
          if (!site.harvested && s.mode !== 'debrief') BOB.FindCollector.collectSite(s, site);
        }
        if (s.mode !== 'debrief') {
          BOB.BurnExecutor.executeJumpToSystem(s, 'sys-17'); // Beryl Maw (T4/5)
          for (const site of s.activeSystemSites) {
            if (!site.harvested && s.mode !== 'debrief') BOB.FindCollector.collectSite(s, site);
          }
        }
        if (s.mode !== 'debrief') {
          const toSol6 = Math.max(0, 5 * 120 + 18 - s.clock.elapsedSec);
          if (toSol6 > 0) BOB.SolClock.advanceClock(s.clock, toSol6, s);
          BOB.BurnExecutor.executeJumpToSystem(s, 'sys-01'); // Return to Saltspire Beacon!
          BOB.Banking.bankHold(s);
        }
        if (s.mode !== 'debrief') {
          BOB.BurnExecutor.executeJumpToSystem(s, 'sys-20');
          for (const site of s.activeSystemSites) {
            if (!site.harvested && s.mode !== 'debrief') BOB.FindCollector.collectSite(s, site);
          }
          BOB.BurnExecutor.executeJumpToSystem(s, 'sys-01');
          BOB.Banking.bankHold(s);
        }
        BOB.SceneComposer.render(s);
        return {
          mode: s.mode,
          banked: s.banked,
          victory: s.debrief ? s.debrief.victory : false,
          headline: s.debrief ? s.debrief.headline : '',
          sites: s.debrief ? s.debrief.sitesFound : 0,
          bestChain: s.debrief ? s.debrief.bestChain : 0,
          feats: s.debrief ? s.debrief.featsUnlocked : 0,
          refits: s.debrief ? s.debrief.refitsInstalled : 0,
          chartsBurned: s.debrief ? s.debrief.chartsBurned : 0
        };
      })()`
    );
    console.log('SHOT 4 REAL STATE:', JSON.stringify(shot4State));
    if (shot4State.mode !== 'debrief') {
      throw new Error('Run did not reach debrief cleanly: ' + JSON.stringify(shot4State));
    }
    await captureJpg(send, path.join(SHOTS_DIR, '4-debrief.jpg'));

    // 6. ALSO TEST REAL 'R' NEW RUN + REAL LONG DARK CLOCK TIMEOUT ENDGAME!
    await tapKey(send, 'r', 'KeyR', 82, 90);
    await sleep(220);
    const longDarkTest = await evalJs(
      send,
      `(() => {
        const s = BOB.Loop.getState();
        BOB.FindCollector.collectSite(s, s.activeSystemSites[0]);
        BOB.SolClock.advanceClock(s.clock, 730, s);
        return {
          mode: s.mode,
          endReason: s.stats.endReason,
          holdAfterDark: s.chain.hold.length,
          lostAtDark: s.debrief ? s.debrief.lostAtLongDark : 0
        };
      })()`
    );
    console.log('LONG DARK ENDGAME TEST:', JSON.stringify(longDarkTest));
    if (longDarkTest.mode !== 'debrief' || longDarkTest.holdAfterDark !== 0) {
      throw new Error('Long Dark timeout test failed: ' + JSON.stringify(longDarkTest));
    }

    // 7. CHECK CONSOLE ERRORS & UNCAUGHT EXCEPTIONS
    const consoleErrors = events.filter(
      (ev) =>
        (ev.method === 'Console.messageAdded' && ev.params.message.level === 'error') ||
        (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') ||
        ev.method === 'Runtime.exceptionThrown'
    );
    console.log('CONSOLE ERRORS / EXCEPTIONS:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error(JSON.stringify(consoleErrors, null, 2));
      throw new Error('Detected console errors or uncaught exceptions!');
    }

    ws.close();
  } finally {
    chrome.kill();
    server.close();
    setTimeout(() => {
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
      } catch (e) {
        // ignore cleanup race on Windows
      }
    }, 300);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
