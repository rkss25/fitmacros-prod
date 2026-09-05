import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';
import { spawn, spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';

const root = process.cwd();
const evidenceDir = path.join(root, 'docs/migration/react-native/evidence/phase1a');
const screenshotDir = path.join(evidenceDir, 'screenshots');
const manifestPath = path.join(evidenceDir, 'runtime-visual-baseline.json');
const argv = process.argv.slice(2);

function getArgValue(name, fallback = '') {
  const prefix = `${name}=`;
  const entry = argv.find((value) => value.startsWith(prefix));
  return entry ? entry.slice(prefix.length) : fallback;
}

function hasArg(name) {
  return argv.includes(name);
}

function loadManifest() {
  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

function writeManifest(manifest) {
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function formatViewport(capture) {
  return `${capture.viewport.width}x${capture.viewport.height}`;
}

function printPlan(manifest) {
  console.log('Phase 1A item 4 runtime visual capture plan');
  console.log(`Source runtime: ${manifest.sourceRuntime}`);
  console.log(`Status: ${manifest.status}`);
  console.log('');
  for (const capture of manifest.captures) {
    console.log(`- ${capture.id}: ${formatViewport(capture)} — ${capture.label}`);
  }
  console.log('');
  for (const exception of manifest.exceptions || []) {
    console.log(`Exception: ${exception.id} — ${exception.disposition}`);
  }
}

function verifyExistingCaptures(manifest) {
  const failures = [];
  let completed = 0;

  for (const capture of manifest.captures) {
    const filePath = path.join(screenshotDir, capture.filename);
    const markedComplete = capture.status === 'complete';

    if (!markedComplete) {
      failures.push(`${capture.id}: pending`);
      continue;
    }

    if (!capture.sha256) {
      failures.push(`${capture.id}: complete entry has no SHA-256`);
      continue;
    }

    if (!fs.existsSync(filePath)) {
      failures.push(`${capture.id}: screenshot file is missing`);
      continue;
    }

    const actual = sha256File(filePath);
    if (actual !== capture.sha256) {
      failures.push(`${capture.id}: screenshot SHA-256 mismatch`);
      continue;
    }

    completed += 1;
  }

  console.log(`Runtime visual evidence: ${completed}/${manifest.captures.length} captures verified.`);
  if (failures.length) {
    for (const failure of failures) console.log(`- ${failure}`);
    return false;
  }

  return true;
}

function findExecutable(candidate) {
  if (!candidate) return '';
  if (candidate.includes(path.sep) && fs.existsSync(candidate)) return candidate;
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', [candidate], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  if (which.status === 0) {
    return String(which.stdout || '').split(/\r?\n/).map((value) => value.trim()).find(Boolean) || '';
  }
  return '';
}

function resolveBrowserPath(explicitPath = '') {
  const candidates = [
    explicitPath,
    process.env.FITMACROS_VISUAL_BROWSER,
    process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '',
    process.platform === 'darwin' ? '/Applications/Chromium.app/Contents/MacOS/Chromium' : '',
    process.platform === 'win32' && process.env.PROGRAMFILES
      ? path.join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe')
      : '',
    process.platform === 'win32' && process.env['PROGRAMFILES(X86)']
      ? path.join(process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe')
      : '',
    'google-chrome',
    'chromium',
    'chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    const resolved = findExecutable(candidate);
    if (resolved) return resolved;
  }

  return '';
}

async function findOpenPort() {
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close((error) => {
        if (error) reject(error);
        else resolve(port);
      });
    });
  });
}

async function waitForHttp(url, timeoutMs = 10000) {
  const startedAt = Date.now();
  let lastError = null;
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status < 500) return response;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Unable to reach ${url}${lastError ? ` (${lastError.message})` : ''}`);
}

class CdpClient {
  constructor(webSocketUrl) {
    this.webSocketUrl = webSocketUrl;
    this.socket = null;
    this.nextId = 1;
    this.pending = new Map();
  }

  async connect() {
    this.socket = new WebSocket(this.webSocketUrl);
    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !this.pending.has(message.id)) return;
      const pending = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
      else pending.resolve(message.result);
    };

    await new Promise((resolve, reject) => {
      this.socket.onopen = resolve;
      this.socket.onerror = reject;
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
    });
  }

  close() {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.close();
  }
}

async function createBrowserSession(browserPath, profileDir) {
  const port = await findOpenPort();
  const browserArgs = [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-default-apps',
    '--window-size=1280,900',
    'about:blank',
  ];

  if (process.platform === 'linux' && (!process.env.DISPLAY || hasArg('--headless'))) {
    browserArgs.unshift('--headless=new');
  } else if (hasArg('--headless')) {
    browserArgs.unshift('--headless=new');
  }

  if (process.platform === 'linux') {
    browserArgs.unshift('--disable-dev-shm-usage', '--disable-gpu');
  }

  if (process.platform === 'linux' && typeof process.getuid === 'function' && process.getuid() === 0) {
    browserArgs.unshift('--no-sandbox');
  }

  const browser = spawn(
    browserPath,
    browserArgs,
    {
      stdio: 'ignore',
      detached: false,
    }
  );

  await waitForHttp(`http://127.0.0.1:${port}/json/version`, 15000);

  const targetResponse = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent('about:blank')}`, {
    method: 'PUT',
  });
  if (!targetResponse.ok) {
    browser.kill();
    throw new Error(`Unable to create browser capture tab (${targetResponse.status}).`);
  }

  const target = await targetResponse.json();
  const cdp = new CdpClient(target.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  return { browser, cdp };
}

async function setViewport(cdp, viewport) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.width < 768,
    screenWidth: viewport.width,
    screenHeight: viewport.height,
  });
}

async function navigate(cdp, url) {
  await cdp.send('Page.navigate', { url });
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

async function getPageState(cdp) {
  const result = await cdp.send('Runtime.evaluate', {
    expression: `(() => ({
      href: location.href,
      protocol: location.protocol,
      title: document.title,
      readyState: document.readyState,
      bodyText: String(document.body?.innerText || '').slice(0, 1200)
    }))()`,
    returnByValue: true,
  });
  return result?.result?.value || {};
}

function assertCaptureOrigin(pageState, baseUrl) {
  const blocked =
    pageState.protocol === 'chrome-error:' ||
    /is blocked|doesn.?t allow you to view this site/i.test(String(pageState.bodyText || ''));

  if (blocked) {
    throw new Error(
      'The browser blocked the application origin. Run this capture workflow on the normal Mac/Chrome development environment where the legacy Vite app is reachable.'
    );
  }

  if (!String(pageState.href || '').startsWith(baseUrl)) {
    throw new Error(`Capture tab is not on the approved legacy runtime origin (${baseUrl}). Current page: ${pageState.href || 'unknown'}`);
  }
}

async function captureScreenshot(cdp, capture) {
  await setViewport(cdp, capture.viewport);
  await new Promise((resolve) => setTimeout(resolve, 350));
  const result = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
    fromSurface: true,
  });
  const filePath = path.join(screenshotDir, capture.filename);
  fs.writeFileSync(filePath, Buffer.from(result.data, 'base64'));
  return filePath;
}

function joinUrl(baseUrl, route) {
  return new URL(route || '/', `${baseUrl.replace(/\/$/, '')}/`).toString();
}

async function askForEnter(rl, message) {
  await rl.question(`${message}\nPress Enter when the state is ready to capture... `);
}

async function runGuidedCapture(manifest) {
  const baseUrl = getArgValue('--base-url', 'http://localhost:5173').replace(/\/$/, '');
  const browserPath = resolveBrowserPath(getArgValue('--browser'));

  if (!browserPath) {
    throw new Error('Google Chrome/Chromium was not found. Set FITMACROS_VISUAL_BROWSER or pass --browser=/path/to/browser.');
  }

  await waitForHttp(`${baseUrl}/login`);

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1a-visual-'));
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let browserSession = null;

  try {
    console.log('');
    console.log('Phase 1A item 4 authenticated/mobile visual capture');
    console.log(`Legacy runtime: ${baseUrl}`);
    console.log(`Browser: ${browserPath}`);
    console.log('');
    console.log('Use a dedicated non-sensitive test/admin account with representative data.');
    console.log('Credentials are entered only in Chrome and are not read or written by this script.');
    console.log('Onboarding captures should use Admin > Onboarding Simulator > Don\'t Save when available.');
    console.log('Do not use Expo placeholder routes for this evidence.');
    console.log('');
    await rl.question('Press Enter to launch the guided capture session... ');

    browserSession = await createBrowserSession(browserPath, profileDir);
    const { cdp } = browserSession;

    const loginCapture = manifest.captures.find((capture) => capture.id === 'login-startup-390x844');
    await setViewport(cdp, loginCapture.viewport);
    await navigate(cdp, joinUrl(baseUrl, loginCapture.route));
    let pageState = await getPageState(cdp);
    assertCaptureOrigin(pageState, baseUrl);

    if (loginCapture.status !== 'complete' || hasArg('--redo')) {
      await askForEnter(rl, 'Confirm the real legacy Login screen is fully rendered and contains no private information.');
      const filePath = await captureScreenshot(cdp, loginCapture);
      loginCapture.sha256 = sha256File(filePath);
      loginCapture.capturedAt = new Date().toISOString();
      loginCapture.status = 'complete';
      loginCapture.captureOrigin = baseUrl;
      writeManifest(manifest);
      console.log(`Captured ${loginCapture.filename}`);
    }

    await askForEnter(
      rl,
      'Sign in in the Chrome window with the dedicated onboarded test/admin account. Wait until the authenticated app is ready.'
    );
    pageState = await getPageState(cdp);
    assertCaptureOrigin(pageState, baseUrl);

    const pendingCaptures = manifest.captures.filter((capture) => capture.id !== loginCapture.id);
    for (const capture of pendingCaptures) {
      if (capture.status === 'complete' && !hasArg('--redo')) {
        console.log(`Skipping already verified capture: ${capture.id}`);
        continue;
      }

      await setViewport(cdp, capture.viewport);

      if (capture.navigation === 'reload') {
        await navigate(cdp, joinUrl(baseUrl, capture.route));
        await cdp.send('Page.reload', { ignoreCache: false });
        await new Promise((resolve) => setTimeout(resolve, 1200));
      } else if (capture.navigation === 'route') {
        await navigate(cdp, joinUrl(baseUrl, capture.route));
      }

      pageState = await getPageState(cdp);
      assertCaptureOrigin(pageState, baseUrl);

      await askForEnter(
        rl,
        `${capture.label}\nViewport: ${formatViewport(capture)}\n${capture.instructions}`
      );

      pageState = await getPageState(cdp);
      assertCaptureOrigin(pageState, baseUrl);
      const filePath = await captureScreenshot(cdp, capture);
      capture.sha256 = sha256File(filePath);
      capture.capturedAt = new Date().toISOString();
      capture.status = 'complete';
      capture.captureOrigin = baseUrl;
      writeManifest(manifest);
      console.log(`Captured ${capture.filename}`);
    }

    const allComplete = manifest.captures.every((capture) => capture.status === 'complete');
    if (allComplete) {
      manifest.status = 'complete';
      manifest.completedAt = new Date().toISOString();
      writeManifest(manifest);
      console.log('');
      console.log('All required runtime screenshots were captured and checksum-pinned.');
      console.log('Run `npm run migration:phase1a:validate` next. The migration docs still require evidence review before formal Phase 1A acceptance.');
    } else {
      console.log('');
      console.log('Capture session ended with pending evidence. Re-run this command to continue.');
    }
  } finally {
    rl.close();
    if (browserSession?.cdp) {
      try {
        await browserSession.cdp.send('Browser.close');
      } catch {
        // The browser may already be closed by the user or platform.
      }
      browserSession.cdp.close();
    }
    if (browserSession?.browser && !browserSession.browser.killed) {
      browserSession.browser.kill();
    }
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

const manifest = loadManifest();

if (hasArg('--plan')) {
  printPlan(manifest);
  process.exit(0);
}

if (hasArg('--verify')) {
  const ok = verifyExistingCaptures(manifest);
  process.exit(ok ? 0 : 1);
}

await runGuidedCapture(manifest);
