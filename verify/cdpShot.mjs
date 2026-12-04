// cdpShot.mjs — load one shot URL in headless Chrome, capture the
// canvas as a 1280x720 PNG, and report every page problem.
// Usage: node verify/cdpShot.mjs <url> <out.png> [exprFile]
// The screenshot is a real render of the game's own code in a browser:
// the staged state is built by boot.js, the frame is drawn once by the
// same composer the loop uses, and the loop never starts, so the frame
// does not tick between load and capture.
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = process.env.CHROME_BIN || '/home/hatch/.local/bin/google-chrome';
const PORT = Number(process.env.CDP_PORT || '9334');
const PAGE_URL = process.argv[2];
const OUT_PNG = process.argv[3];
const EXPR_FILE = process.argv[4] || '';
const WAIT_MS = Number(process.env.CDP_WAIT_MS || '2500');

if (!PAGE_URL || !OUT_PNG) {
  console.log('usage: node verify/cdpShot.mjs <url> <out.png> [exprFile]');
  process.exit(2);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('http ' + res.status + ' for ' + url);
  return res.json();
}

function launchChrome() {
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1280,720',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=/tmp/bob-cdp-profile-shot',
    'about:blank',
  ];
  const child = spawn(CHROME, args, { stdio: 'ignore' });
  child.on('error', (err) => {
    console.log('CHROME_LAUNCH_ERROR: ' + err.message);
    process.exit(2);
  });
  return child;
}

async function waitForEndpoint(tries) {
  for (let i = 0; i < tries; i++) {
    try {
      const list = await fetchJson('http://127.0.0.1:' + PORT + '/json/version');
      if (list && list.webSocketDebuggerUrl) return list;
    } catch (err) { /* Chrome is still starting */ }
    await sleep(400);
  }
  throw new Error('chrome devtools endpoint never came up');
}

class CdpSession {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    ws.onmessage = (msg) => {
      let data = null;
      try { data = JSON.parse(msg.data); } catch (err) { return; }
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message || 'cdp error'));
        else resolve(data.result);
      } else if (data.method) {
        this.events.push(data);
      }
    };
  }

  send(method, params) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      const text = res.exceptionDetails.exception
        ? res.exceptionDetails.exception.description || ''
        : res.exceptionDetails.text || 'eval failed';
      return { error: String(text).split('\n')[0] };
    }
    return { value: res.result ? res.result.value : undefined };
  }
}

async function main() {
  const chrome = launchChrome();
  try {
    await waitForEndpoint(30);
    const targets = await fetchJson('http://127.0.0.1:' + PORT + '/json/list');
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('no page target');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    const cdp = new CdpSession(ws);
    await cdp.send('Runtime.enable', {});
    await cdp.send('Page.enable', {});
    await cdp.send('Log.enable', {});
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280, height: 720, deviceScaleFactor: 1, mobile: false,
    });
    await cdp.send('Page.navigate', { url: PAGE_URL });
    await sleep(WAIT_MS);
    if (EXPR_FILE) {
      const expr = fs.readFileSync(EXPR_FILE, 'utf8');
      const out = await cdp.evaluate(expr);
      if (out.error) console.log('EVAL_ERROR: ' + out.error);
      else if (typeof out.value === 'string') console.log(out.value);
      else console.log(JSON.stringify(out.value));
    }
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(OUT_PNG, Buffer.from(shot.data, 'base64'));
    console.log('SHOT_SAVED: ' + OUT_PNG + ' bytes=' + fs.statSync(OUT_PNG).size);
    const problems = [];
    for (const ev of cdp.events) {
      if (ev.method === 'Log.entryAdded' && ev.params.entry.level === 'error') {
        problems.push('PAGE_ERROR: ' + ev.params.entry.text + ' ' + (ev.params.entry.url || ''));
      }
      if (ev.method === 'Runtime.exceptionThrown') {
        const d = ev.params.exceptionDetails;
        problems.push('PAGE_EXCEPTION: ' + (d.text || '') + ' ' + ((d.exception || {}).description || '').split('\n')[0]);
      }
      if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') {
        const parts = (ev.params.args || []).map((a) => a.value || a.description || '').join(' ');
        problems.push('CONSOLE_ERROR: ' + parts);
      }
    }
    for (const line of problems) console.log(line);
    if (problems.length === 0) console.log('PAGE_PROBLEMS: none');
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.log('PROBE_FAILED: ' + err.message);
  process.exit(1);
});
