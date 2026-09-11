// Run with the site served locally and a disposable Chrome profile:
// chrome --headless=new --remote-debugging-port=9223 --user-data-dir=<temporary-directory>
// node scripts/test-pwa.mjs http://127.0.0.1:8765/pet-commerce-link-hub/
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:8765/pet-commerce-link-hub/';
const targets = await (await fetch('http://127.0.0.1:9223/json')).json();
const socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
let serial = 0;
const pending = new Map();
let workerSocket;
let workerSend;
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id) return;
  const waiter = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
  else waiter.resolve(message.result);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++serial;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(expression) {
  for (let i = 0; i < 80; i++) {
    if (await evaluate(expression)) return;
    await delay(100);
  }
  throw new Error(`Timed out: ${expression}`);
}
async function navigate(path = '') {
  await send('Page.navigate', { url: new URL(path, base).href });
  await until('document.readyState === "complete"');
}
try {
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setEmulatedMedia', { features: [] });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Storage.clearDataForOrigin', { origin: new URL(base).origin, storageTypes: 'all' });
  await navigate();
  await until('Boolean(document.querySelector(".pwa-dialog"))');
  await delay(2200);
  assert.equal(await evaluate('document.querySelector(".pwa-dialog").open'), true);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".pwa-logo")).display !== "none"'), true);
  await until('Boolean(navigator.serviceWorker.controller)');
  assert.equal(await evaluate('document.activeElement.classList.contains("pwa-close")'), true);
  const manifest = await send('Page.getAppManifest');
  assert.equal(manifest.errors.length, 0, JSON.stringify(manifest.errors));
  assert.equal(JSON.parse(manifest.data).start_url, './');
  const installability = await send('Page.getInstallabilityErrors');
  assert.equal(installability.installabilityErrors.length, 0, JSON.stringify(installability));
  await evaluate('document.querySelector(".pwa-dismiss").click()');
  await navigate();
  await delay(1800);
  assert.equal(await evaluate('document.querySelector(".pwa-dialog").open'), false);
  await evaluate('document.querySelector(".pwa-launcher").focus(); document.querySelector(".pwa-launcher").click()');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  assert.equal(await evaluate('document.querySelector(".pwa-dialog").open'), false);
  assert.equal(await evaluate('document.activeElement.classList.contains("pwa-launcher")'), true);
  await evaluate('document.querySelector(".pwa-launcher").click(); document.querySelector(".pwa-close").click()');
  assert.equal(await evaluate('document.querySelector(".pwa-dialog").open'), false);
  console.log('PASS manifest, Chrome installability, first visit, repeat visit, CTA, Escape and focus restoration');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1' });
  await navigate();
  await evaluate('document.querySelector(".pwa-launcher").click()');
  assert.equal(await evaluate('document.querySelector(".pwa-help-details").open'), false);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".pwa-logo")).display'), 'none');
  // Headless Chrome may still expose its native event under an iOS UA; consume it with a simulated dismissal.
  await evaluate(`(() => { const event = new Event('beforeinstallprompt'); event.prompt = async () => {}; event.userChoice = Promise.resolve({ outcome: 'dismissed' }); dispatchEvent(event); document.querySelector('.pwa-install').click(); })()`);
  await until('!document.querySelector(".pwa-help").hidden');
  assert.match(await evaluate('document.querySelector(".pwa-help").textContent'), /Safari/);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  assert.equal(await evaluate('document.querySelector(".pwa-dialog").getBoundingClientRect().bottom <= innerHeight'), true);
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [844, 390]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    assert.equal(await evaluate(`(() => {
      const button = document.querySelector('.pwa-close');
      const r = button.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
    })()`), true, `Close button visible at ${width}x${height}`);
    assert.equal(await evaluate('document.querySelector(".pwa-dialog").scrollWidth <= document.querySelector(".pwa-dialog").clientWidth'), true);
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  if (process.env.PWA_SCREENSHOT) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(process.env.PWA_SCREENSHOT, Buffer.from(shot.data, 'base64'));
  }
  await evaluate(`dispatchEvent(new Event('appinstalled'))`);
  assert.equal(await evaluate('document.querySelector(".pwa-launcher").hidden && !document.querySelector(".pwa-dialog").open'), true);
  console.log('PASS mobile layout, iOS instructions, dismissed install fallback, installed UI');

  const standaloneScript = await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });" });
  await navigate();
  assert.equal(await evaluate('document.querySelector(".pwa-launcher").hidden'), true);
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: standaloneScript.identifier });
  await navigate('guides/brands/real_power_buying_guide.html');
  assert.equal(await evaluate('Boolean(document.querySelector(".pwa-ui, link[rel=manifest]"))'), false);
  // Workers have a separate CDP target; emulate offline there as well as in the page.
  const workerTargets = await (await fetch('http://127.0.0.1:9223/json')).json();
  const worker = workerTargets.find(t => t.type === 'service_worker' && t.url === new URL('sw.js', base).href);
  assert.ok(worker, 'Service worker debugging target exists');
  workerSocket = new WebSocket(worker.webSocketDebuggerUrl);
  await new Promise(resolve => workerSocket.addEventListener('open', resolve, { once: true }));
  const workerPending = new Map();
  let workerSerial = 0;
  workerSocket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const waiter = workerPending.get(message.id);
    workerPending.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  });
  workerSend = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++workerSerial;
    workerPending.set(id, { resolve, reject });
    workerSocket.send(JSON.stringify({ id, method, params }));
  });
  await workerSend('Network.enable');
  await workerSend('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await navigate();
  assert.match(await evaluate('document.title'), /好厝邊/);
  await navigate('guides/brands/real_power_buying_guide.html');
  assert.match(await evaluate('document.title'), /瑞威/);
  await navigate('guides/brands/not-cached.html');
  assert.match(await evaluate('document.title'), /目前沒有網路/);
  await until(`document.getElementById('home')?.href === ${JSON.stringify(base)}`);
  console.log('PASS standalone mode, guides without install UI, offline homepage, cached guide, fallback and fallback home link');
} finally {
  if (workerSend) await workerSend('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  workerSocket?.close();
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  socket.close();
}
