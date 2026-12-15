// Headless check: a letter typed in edit mode lands once, also after leaving and re-entering edit mode
// and after sending. Regression test for "tthhee ccuussttoommeerr" (0.4.5).
// Usage: node tests/e2e_typing.mjs
// Env: REDPEN=path to the redpen script (default: the one next to tests/), PWDIR=dir with
//      node_modules/playwright-core (default: the current directory), CHROME=browser binary.
import { createRequire } from 'module';
import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';
import http from 'http';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const redpen = process.env.REDPEN || path.join(here, '..', 'redpen');
const pw = process.env.PWDIR || process.cwd();
const { chromium } = createRequire(path.join(pw, 'package.json'))('playwright-core');
let exe = process.env.CHROME;
if (!exe) {
  const base = path.join(os.homedir(), '.cache/ms-playwright');
  const dirs = fs.existsSync(base) ? fs.readdirSync(base).filter((d) => d.startsWith('chromium-')) : [];
  const cand = dirs.map((d) => path.join(base, d, 'chrome-linux64/chrome')).find((p) => fs.existsSync(p));
  exe = cand || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'redpen-typing-'));
fs.writeFileSync(path.join(dir, 'index.html'),
  '<!doctype html><html><body><h1>Title</h1><p id="p">the customer</p><p id="q">second block</p></body></html>');
const port = 20000 + Math.floor(Math.random() * 20000);
const srv = spawn('python3', [redpen, dir, '--port', String(port), '--local', '--no-send'], { stdio: 'ignore' });
const stop = () => { try { srv.kill(); } catch (e) {} fs.rmSync(dir, { recursive: true, force: true }); };

let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail = 1; };
try {
  const url = `http://127.0.0.1:${port}/index.html`;
  for (let i = 0; i < 50; i++) {
    if (await new Promise((res) => http.get(url, (r) => { r.resume(); res(r.statusCode === 200); }).on('error', () => res(false)))) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('.__ann-tab, #__ann-root, html', { state: 'attached' });
  await page.waitForTimeout(500);
  const text = () => page.evaluate(() => document.getElementById('p').innerText);
  const edit = async () => { await page.keyboard.press('Control+e'); await page.waitForTimeout(150); };

  // Cycle 1: type, leave edit mode, re-enter, type again.
  await edit();
  await page.click('#p');
  await page.keyboard.press('End');
  await page.keyboard.type('ab');
  ok((await text()).includes('abab') === false && (await text()).includes('ab'), 'first typing lands once: ' + JSON.stringify(await text()));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await edit();
  await page.click('#p');
  await page.keyboard.press('End');
  await page.keyboard.type('cd');
  const t2 = await text();
  const count = (s, sub) => s.split(sub).length - 1;
  ok(t2.includes('abcd') && count(t2, 'ab') === 1 && !t2.includes('aabb') && !t2.includes('ccdd'),
     'second typing after re-entering edit mode lands once: ' + JSON.stringify(t2));

  // Cycle 2: send, then edit the same block again.
  await page.keyboard.press('Control+Enter');
  await page.waitForTimeout(800);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await edit();
  await page.click('#p');
  await page.keyboard.press('End');
  await page.keyboard.type('ef');
  const t3 = await text();
  ok(t3.includes('ef') && !t3.includes('eeff') && count(t3, 'ab') <= 1,
     'typing after send and re-edit lands once: ' + JSON.stringify(t3));
  await browser.close();
} catch (e) {
  console.log('FAIL error: ' + e.message);
  fail = 1;
} finally {
  stop();
}
console.log(fail ? 'FAILED' : 'ALL PASS');
process.exit(fail);
