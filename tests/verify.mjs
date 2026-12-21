#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const EDGE_PATHS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
];

const args = process.argv.slice(2);
const screenshotArgIdx = args.indexOf('--screenshot');
const screenshotPath = screenshotArgIdx >= 0 ? args[screenshotArgIdx + 1] : null;
const jsonOutput = args.includes('--json');

function findBrowser() {
  for (const p of EDGE_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No headless Chromium/Edge binary found.');
}

function staticChecks(html) {
  const bytes = Buffer.byteLength(html, 'utf8');
  const lines = html.split(/\r?\n/).length;
  const scriptMatches = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const jsErrors = [];
  for (let i = 0; i < scriptMatches.length; i++) {
    try {
      new vm.Script(scriptMatches[i][1], { filename: `index.html#script${i}` });
    } catch (err) {
      jsErrors.push(err.message);
    }
  }
  const externalScripts = [...html.matchAll(/<script[^>]+src=/gi)].length;
  const externalStyles = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:/gi)].length;
  const allScriptCode = scriptMatches.map(m => m[1]).join('\n');
  const nativePopups = (allScriptCode.match(/\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/g) || []).length;
  const dataUris = html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g) || [];
  const uniqueDataUris = new Set(dataUris);
  const duplicateDataUriBytes = dataUris.reduce((sum, u) => sum + u.length, 0) - [...uniqueDataUris].reduce((sum, u) => sum + u.length, 0);
  const hasReducedMotion = /prefers-reduced-motion/i.test(html);
  const hasPrintStylesheet = /@media\s+print/i.test(html);
  const versionMatch = html.match(/id="app-version"[^>]*>([^<]+)</i);
  const visibleVersion = versionMatch ? versionMatch[1].trim() : null;

  return {
    bytes,
    lines,
    scriptCount: scriptMatches.length,
    jsSyntaxOk: jsErrors.length === 0,
    jsErrors,
    externalScripts,
    externalStyles,
    nativePopups,
    dataUriCount: dataUris.length,
    uniqueDataUriCount: uniqueDataUris.size,
    duplicateDataUriBytes,
    hasReducedMotion,
    hasPrintStylesheet,
    visibleVersion
  };
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression: `(async () => { ${expression} })()`,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Eval exception';
      throw new Error(desc);
    }
    return res.result?.value;
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function waitForDevTools(port, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error('Timed out waiting for headless browser DevTools endpoint.');
}

async function runBrowserSuite() {
  const browserPath = findBrowser();
  const port = 9222 + Math.floor(Math.random() * 500);
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cps-headless-'));
  const fileUrl = pathToFileURL(INDEX_PATH).href;

  const proc = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--window-size=1366,900',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  const results = { passed: 0, failed: 0, checks: [], consoleErrors: [], pageErrors: [], metrics: {} };
  const assertCheck = (name, cond, detail = '') => {
    if (cond) {
      results.passed++;
      results.checks.push({ name, ok: true, detail });
    } else {
      results.failed++;
      results.checks.push({ name, ok: false, detail });
    }
  };

  let cdp;
  try {
    const wsUrl = await waitForDevTools(port);
    cdp = new CDPClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

    // Navigate and measure cold start
    const navStart = performance.now();
    await cdp.send('Page.navigate', { url: fileUrl });
    await cdp.eval(`
      await new Promise(r => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
      });
    `);
    const wallLoadMs = Math.round(performance.now() - navStart);

    // Collect runtime errors
    const collectErrors = () => {
      for (const ev of cdp.events) {
        if (ev.method === 'Runtime.exceptionThrown') {
          results.pageErrors.push(ev.params.exceptionDetails?.exception?.description || ev.params.exceptionDetails?.text || 'Unknown exception');
        }
        if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') {
          results.consoleErrors.push(ev.params.args?.map(a => a.value || a.description).join(' ') || 'Console error');
        }
      }
      cdp.events.length = 0;
    };
    collectErrors();

    // 1. DOM integrity & timing
    const domInfo = await cdp.eval(`
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
      const nav = performance.getEntriesByType('navigation')[0];
      return {
        title: document.title,
        domNodes: document.querySelectorAll('*').length,
        dupIds,
        dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        loadMs: nav ? Math.round(nav.loadEventEnd) : null,
        skipLinks: document.querySelectorAll('[data-skip]').length,
        paletteChoices: document.getElementById('total')?.textContent || '',
        copyDisabledInitially: document.getElementById('copy')?.disabled,
        versionText: document.getElementById('app-version')?.textContent?.trim() || null,
        heroTopY: Math.round(document.querySelector('#music-workspace .hero')?.getBoundingClientRect().top || 999),
        avatarsHydrated: [...document.querySelectorAll('[data-charlie-avatar]')].every(img => img.src.startsWith('data:image/webp;base64,'))
      };
    `);
    results.metrics = { wallLoadMs, dclMs: domInfo.dclMs, loadMs: domInfo.loadMs, domNodes: domInfo.domNodes, heroTopY: domInfo.heroTopY };
    assertCheck('Zero duplicate DOM IDs', domInfo.dupIds.length === 0, domInfo.dupIds.join(', '));
    assertCheck('Visible version badge present', /^v\d+\.\d+\.\d+$/.test(domInfo.versionText || ''), domInfo.versionText || 'missing');
    assertCheck('Avatars hydrated from single embedded source', domInfo.avatarsHydrated);
    assertCheck('Hero above-the-fold (top < 160px)', domInfo.heroTopY < 160, `heroTopY=${domInfo.heroTopY}px`);
    assertCheck('Skip links present', domInfo.skipLinks >= 2, `count=${domInfo.skipLinks}`);
    assertCheck('Empty initial state disables Copy', domInfo.copyDisabledInitially === true);

    // 2. First-Time User: Music recipe + brief + pin + latency
    const musicFlow = await cdp.eval(`
      const t0 = performance.now();
      const preset = document.getElementById('preset');
      preset.value = '1940s radio-drama underscoring';
      preset.dispatchEvent(new Event('change', { bubbles: true }));
      const idea = document.getElementById('idea');
      idea.value = 'Late-night letter home during blackout';
      idea.dispatchEvent(new Event('input', { bubbles: true }));
      const firstPin = document.querySelector('#selection .token button');
      if (firstPin) firstPin.click();
      const elapsedMs = performance.now() - t0;
      const out = document.getElementById('output').value;
      const count = document.getElementById('count').textContent;
      const copyEnabled = !document.getElementById('copy').disabled;
      return { elapsedMs: Number(elapsedMs.toFixed(2)), outLen: out.length, outSample: out.slice(0, 120), count, copyEnabled };
    `);
    results.metrics.musicFlowMs = musicFlow.elapsedMs;
    assertCheck('Music recipe + brief + pin generates output', musicFlow.outLen > 50 && musicFlow.copyEnabled, `len=${musicFlow.outLen}, ${musicFlow.elapsedMs}ms`);
    assertCheck('Music input feedback < 100ms', musicFlow.elapsedMs < 100, `${musicFlow.elapsedMs}ms`);

    // 2b. Budget meter, ElevenLabs/Hedra presets, Undo Reset, Display toggle, Keyboard shortcuts
    const pass1Flow = await cdp.eval(`
      // Budget meter & ElevenLabs preset
      const beforeResetOut = document.getElementById('output').value;
      const gen = document.getElementById('music-generator');
      gen.value = 'elevenlabs-music';
      gen.dispatchEvent(new Event('input', { bubbles: true }));
      const elevenBudget = Number(document.getElementById('limit').value);
      const meterPct = Number(document.getElementById('music-budget-bar').getAttribute('aria-valuenow'));
      const meterState = document.getElementById('music-budget-bar').dataset.state;
      gen.value = 'suno';
      gen.dispatchEvent(new Event('input', { bubbles: true }));

      // Music Undo Reset
      const preReset = document.getElementById('output').value;
      document.getElementById('reset').click();
      const clearedAfterReset = document.getElementById('output').value === '';
      const undoVisible = !document.getElementById('music-undo-banner').hidden;
      document.getElementById('music-undo-btn').click();
      const restoredExact = document.getElementById('output').value === preReset;

      // Display drawer toggle
      document.getElementById('display-toggle').click();
      const displayOpened = !document.getElementById('studio-preferences').hidden && document.getElementById('studio-preferences').open;
      document.getElementById('display-toggle').click();
      const displayClosed = document.getElementById('studio-preferences').hidden;

      // Keyboard shortcuts: Alt+2 -> Cinema + Hedra preset, / -> search focus, Alt+3 -> Music
      document.body.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', altKey: true, bubbles: true }));
      const switchedCinema = !document.getElementById('visual-workspace').hidden && document.querySelector('[data-workspace="cinema"]').getAttribute('aria-pressed') === 'true';
      const vGen = document.getElementById('visual-generator');
      vGen.value = 'hedra';
      vGen.dispatchEvent(new Event('input', { bubbles: true }));
      const hedraBudget = Number(document.getElementById('visual-limit').value);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '3', altKey: true, bubbles: true }));
      const switchedMusic = !document.getElementById('music-workspace').hidden;
      document.body.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
      const slashFocusedSearch = document.activeElement?.id === 'search';

      return { elevenBudget, meterPct, meterState, clearedAfterReset, undoVisible, restoredExact, displayOpened, displayClosed, switchedCinema, hedraBudget, switchedMusic, slashFocusedSearch };
    `);
    assertCheck('ElevenLabs & Hedra presets + live budget meter', pass1Flow.elevenBudget === 450 && pass1Flow.hedraBudget === 1000 && pass1Flow.meterPct > 0, `eleven=${pass1Flow.elevenBudget}, hedra=${pass1Flow.hedraBudget}, pct=${pass1Flow.meterPct}%(${pass1Flow.meterState})`);
    assertCheck('Non-destructive Undo Reset restores exact prompt', pass1Flow.clearedAfterReset && pass1Flow.undoVisible && pass1Flow.restoredExact);
    assertCheck('Display drawer toggle & keyboard shortcuts (Alt+2/3, /)', pass1Flow.displayOpened && pass1Flow.displayClosed && pass1Flow.switchedCinema && pass1Flow.switchedMusic && pass1Flow.slashFocusedSearch, JSON.stringify(pass1Flow));

    // 3. Negative prompt (separate & inline)
    const negFlow = await cdp.eval(`
      const ex = document.getElementById('exclude');
      ex.value = 'No piano, no strings; avoid trap hats';
      ex.dispatchEvent(new Event('input', { bubbles: true }));
      const formatted = document.getElementById('negative-output').value;
      const place = document.getElementById('negative-placement');
      place.value = 'inline';
      place.dispatchEvent(new Event('input', { bubbles: true }));
      const inlineOut = document.getElementById('output').value;
      place.value = 'separate';
      place.dispatchEvent(new Event('input', { bubbles: true }));
      return { formatted, hasInlineAvoid: inlineOut.includes('Avoid: piano, strings, trap hats') };
    `);
    assertCheck('Negative prompt formatting & inline toggle', negFlow.formatted === 'piano, strings, trap hats' && negFlow.hasInlineAvoid, negFlow.formatted);

    // 4. Reverse-Engineer & Era Analyzer flow
    const revFlow = await cdp.eval(`
      document.getElementById('open-reverse').click();
      document.getElementById('rev-sample').click();
      const heading1 = document.getElementById('rev-era-heading').textContent;
      const driftVisible = !document.getElementById('rev-drift').hidden;
      document.getElementById('rev-steer-bigband').click();
      const heading2 = document.getElementById('rev-era-heading').textContent;
      const rebuilt = document.getElementById('rev-output').value;
      document.getElementById('rev-load-studio').click();
      const dialogClosed = !document.getElementById('reverse-dialog').open;
      const studioOut = document.getElementById('output').value;
      return { heading1, driftVisible, heading2, rebuiltLen: rebuilt.length, dialogClosed, studioOutLen: studioOut.length };
    `);
    assertCheck('Reverse-engineer detects 1940s era drift & steers cleanly', revFlow.driftVisible && revFlow.heading2.includes('Classic 1940s Big Band') && revFlow.rebuiltLen > 50 && revFlow.dialogClosed && revFlow.studioOutLen > 50, revFlow.heading2);

    // 4b. Visual/Cinema Reverse-Engineer & Conflict Analyzer + Undo
    const visualRevFlow = await cdp.eval(`
      document.querySelector('[data-workspace="cinema"]').click();
      document.getElementById('visual-subject').value = 'Prior cinema draft';
      document.getElementById('visual-subject').dispatchEvent(new Event('input', { bubbles: true }));
      const priorOut = document.getElementById('visual-output').value;
      document.getElementById('visual-open-reverse').click();
      document.getElementById('rev-sample').click();
      const conflictShown = !document.getElementById('rev-drift').hidden && document.getElementById('rev-drift').textContent.includes('Camera motion conflict');
      const fixBtns = [...document.querySelectorAll('#rev-visual-fix-row button')];
      const hasFixBtns = fixBtns.length >= 2;
      if (fixBtns[0]) fixBtns[0].click();
      const conflictResolved = document.getElementById('rev-drift').hidden && !document.getElementById('rev-output').value.toLowerCase().includes('locked-off camera');
      const techVal = document.getElementById('rev-tech').value;
      const hasSpecs = techVal.includes('16:9') && techVal.includes('24 fps') && techVal.includes('35 mm');
      document.getElementById('rev-load-studio').click();
      const loadedOut = document.getElementById('visual-output').value;
      const undoVisible = !document.getElementById('visual-undo-banner').hidden;
      document.getElementById('visual-undo-btn').click();
      const restoredPrior = document.getElementById('visual-output').value === priorOut;
      document.querySelector('[data-workspace="music"]').click();
      return { conflictShown, hasFixBtns, conflictResolved, techVal, hasSpecs, loadedLen: loadedOut.length, undoVisible, restoredPrior };
    `);
    assertCheck('Cinema Reverse-Engineer detects camera conflict, auto-fixes 1-click, extracts specs & loads with Undo', visualRevFlow.conflictShown && visualRevFlow.hasFixBtns && visualRevFlow.conflictResolved && visualRevFlow.hasSpecs && visualRevFlow.loadedLen > 50 && visualRevFlow.undoVisible && visualRevFlow.restoredPrior, visualRevFlow.techVal);

    // 5. Art & Cinema workspaces + Advanced mode + independent drafts
    const visualFlow = await cdp.eval(`
      document.querySelector('[data-workspace="art"]').click();
      document.querySelector('[data-mode="advanced"]').click();
      const advVisible = !document.getElementById('visual-advanced').hidden;
      const recipe = document.getElementById('visual-recipe');
      recipe.value = 'Editorial portrait';
      recipe.dispatchEvent(new Event('change', { bubbles: true }));
      const artOut = document.getElementById('visual-output').value;
      document.querySelector('[data-workspace="cinema"]').click();
      const cineRecipe = document.getElementById('visual-recipe');
      cineRecipe.value = 'Slow-burn reveal';
      cineRecipe.dispatchEvent(new Event('change', { bubbles: true }));
      const cineOut = document.getElementById('visual-output').value;
      document.querySelector('[data-workspace="art"]').click();
      const artPersisted = document.getElementById('visual-output').value === artOut;
      document.querySelector('[data-workspace="music"]').click();
      return { advVisible, artLen: artOut.length, cineLen: cineOut.length, artPersisted };
    `);
    assertCheck('Art & Cinema workspaces + Advanced mode + draft isolation', visualFlow.advVisible && visualFlow.artLen > 30 && visualFlow.cineLen > 30 && visualFlow.artPersisted);

    // 5b. Local Prompt Vault: save Music + Art, filter, search, XSS check, delete+undo, load round-trip, 50-item perf
    const vaultFlow = await cdp.eval(`
      // Save current Music prompt to Vault
      const musicOutBefore = document.getElementById('output').value;
      document.getElementById('save-vault').click();
      const countAfterMusic = Number(document.getElementById('vault-count').textContent);

      // Switch to Art, save with XSS-attempt title via Vault dialog
      document.querySelector('[data-workspace="art"]').click();
      const artOutBefore = document.getElementById('visual-output').value;
      document.getElementById('vault-toggle').click();
      document.getElementById('vault-title-input').value = '<img src=x onerror="window.__xss=1"> Editorial Hero';
      document.getElementById('vault-save-current').click();
      const countAfterArt = Number(document.getElementById('vault-count').textContent);
      const xssTriggered = Boolean(window.__xss);

      // Filter by Music & search
      document.querySelector('[data-vault-filter="music"]').click();
      const musicFilteredCount = document.querySelectorAll('#vault-list .vault-item').length;
      document.querySelector('[data-vault-filter="all"]').click();

      // Compare A/B between the 2 saved snapshots
      const cmpBtns = [...document.querySelectorAll('#vault-list .vault-item button')].filter(b => b.textContent.startsWith('Compare'));
      if (cmpBtns[0]) cmpBtns[0].click();
      const cmpBtns2 = [...document.querySelectorAll('#vault-list .vault-item button')].filter(b => b.textContent.startsWith('Compare'));
      if (cmpBtns2[1]) cmpBtns2[1].click();
      const compareVisible = !document.getElementById('vault-compare-panel').hidden;
      const onlyACount = document.querySelectorAll('#vault-compare-only-a .diff-chip').length;
      const onlyBCount = document.querySelectorAll('#vault-compare-only-b .diff-chip').length;
      const titleABeforeSwap = document.getElementById('vault-compare-a-title').textContent;
      document.getElementById('vault-compare-swap').click();
      const titleAAfterSwap = document.getElementById('vault-compare-a-title').textContent;
      document.getElementById('vault-compare-clear').click();
      const compareCleared = document.getElementById('vault-compare-panel').hidden;

      // Delete first item & Undo
      const delBtn = document.querySelector('#vault-list .vault-item button:last-child');
      if (!delBtn) throw new Error('No delete button: items=' + vaultItems.length + ' filter=' + vaultFilter + ' musicOut=' + musicOutBefore.length + ' artOut=' + artOutBefore.length);
      delBtn.click();
      const countAfterDelete = Number(document.getElementById('vault-count').textContent);
      document.getElementById('vault-undo-btn').click();
      const countAfterUndo = Number(document.getElementById('vault-count').textContent);

      // Reset Music, then Load saved Music snapshot back from Vault
      document.getElementById('vault-dialog').close();
      document.querySelector('[data-workspace="music"]').click();
      document.getElementById('reset').click();
      const resetEmpty = document.getElementById('output').value === '';
      document.getElementById('vault-toggle').click();
      document.querySelector('[data-vault-filter="music"]').click();
      document.querySelector('#vault-list .vault-item .primary').click();
      const loadedMusicMatches = document.getElementById('output').value === musicOutBefore;

      // 50-item Vault render speed test
      for (let i = 0; i < 48; i++) {
        vaultItems.push({
          id: 'perf_' + i,
          title: 'Perf Prompt ' + i,
          workspace: ['music','art','cinema'][i % 3],
          generator: 'Suno · Styles',
          prompt: 'Sample prompt body number ' + i + ' with atmospheric cues and tight rhythm.',
          exclusions: '',
          savedAt: new Date().toISOString(),
          state: null
        });
      }
      const t0 = performance.now();
      document.querySelector('[data-vault-filter="all"]').click();
      renderVault();
      const render50Ms = Number((performance.now() - t0).toFixed(2));
      const renderedCards = document.querySelectorAll('#vault-list .vault-item').length;
      // Clean up test vault items
      vaultItems = [];
      writeVault();
      updateVaultBadge();

      return { countAfterMusic, countAfterArt, xssTriggered, musicFilteredCount, compareVisible, onlyACount, onlyBCount, swapped: titleABeforeSwap !== titleAAfterSwap, compareCleared, countAfterDelete, countAfterUndo, resetEmpty, loadedMusicMatches, render50Ms, renderedCards };
    `);
    results.metrics.vaultRender50Ms = vaultFlow.render50Ms;
    assertCheck('Local Prompt Vault save/filter/delete+undo/round-trip restore', vaultFlow.countAfterMusic === 1 && vaultFlow.countAfterArt === 2 && !vaultFlow.xssTriggered && vaultFlow.musicFilteredCount === 1 && vaultFlow.countAfterDelete === 1 && vaultFlow.countAfterUndo === 2 && vaultFlow.resetEmpty && vaultFlow.loadedMusicMatches, `render50=${vaultFlow.render50Ms}ms`);
    assertCheck('Vault A/B Prompt Diff computes unique clauses, swaps & clears', vaultFlow.compareVisible && vaultFlow.onlyACount > 0 && vaultFlow.onlyBCount > 0 && vaultFlow.swapped && vaultFlow.compareCleared, `onlyA=${vaultFlow.onlyACount}, onlyB=${vaultFlow.onlyBCount}`);
    assertCheck('Vault 50-item render < 50ms & XSS-safe', !vaultFlow.xssTriggered && vaultFlow.renderedCards === 50 && vaultFlow.render50Ms < 50, `${vaultFlow.render50Ms}ms, cards=${vaultFlow.renderedCards}`);

    // 5c. Custom cues in Music & Art + Vault persistence + Copy button flash feedback
    const pass3Flow = await cdp.eval(`
      // Music custom cue
      document.querySelector('[data-workspace="music"]').click();
      const s = document.getElementById('search');
      s.value = 'Hammond B3 Leslie';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      const addMusicBtn = document.querySelector('#matches [data-add-custom="true"]');
      const musicAddVisible = Boolean(addMusicBtn);
      if (addMusicBtn) addMusicBtn.click();
      const musicHasCustom = document.getElementById('output').value.includes('Hammond B3 Leslie');

      // Art custom cue + hostile 150-char custom cue cap
      document.querySelector('[data-workspace="art"]').click();
      const vs = document.getElementById('visual-search');
      vs.value = '35mm Anamorphic Flare';
      vs.dispatchEvent(new Event('input', { bubbles: true }));
      const addArtBtn = document.querySelector('#visual-matches [data-add-custom="true"]');
      if (addArtBtn) addArtBtn.click();
      const artHasCustom = document.getElementById('visual-output').value.includes('35mm Anamorphic Flare');

      // Save Art with custom cue to Vault, reset Art, restore from Vault
      document.getElementById('visual-save-vault').click();
      document.getElementById('visual-reset').click();
      document.getElementById('vault-toggle').click();
      document.querySelector('[data-vault-filter="art"]').click();
      document.querySelector('#vault-list .vault-item .primary').click();
      const artCustomRestoredFromVault = document.getElementById('visual-output').value.includes('35mm Anamorphic Flare');
      vaultItems = []; writeVault(); updateVaultBadge();

      // Hostile 150-char custom cue capped at 80 chars
      const longCue = 'X'.repeat(150);
      vs.value = longCue;
      vs.dispatchEvent(new Event('input', { bubbles: true }));
      const addLongBtn = document.querySelector('#visual-matches [data-add-custom="true"]');
      if (addLongBtn) addLongBtn.click();
      const longCueCapped = [...draft().selected.keys()].some(k => k.length === 80);

      // Rapid double-click Copy flash doesn't corrupt original label
      const copyBtn = document.getElementById('visual-copy');
      flashCopiedButton(copyBtn);
      flashCopiedButton(copyBtn);
      const flashedText = copyBtn.textContent;
      const origPreserved = copyBtn.dataset.origLabel === 'Copy prompt';
      document.querySelector('[data-workspace="music"]').click();

      return { musicAddVisible, musicHasCustom, artHasCustom, artCustomRestoredFromVault, longCueCapped, flashedText, origPreserved };
    `);
    assertCheck('Custom cues work across Music & Art and round-trip via Vault', pass3Flow.musicAddVisible && pass3Flow.musicHasCustom && pass3Flow.artHasCustom && pass3Flow.artCustomRestoredFromVault && pass3Flow.longCueCapped, JSON.stringify(pass3Flow));
    assertCheck('Copy button flash feedback preserves original label on rapid double-click', pass3Flow.flashedText === 'Copied ✓' && pass3Flow.origPreserved);

    // 5d. Pin-aware Inspire / Remix across Music & Art + Undo
    const inspireFlow = await cdp.eval(`
      const t0 = performance.now();
      document.querySelector('[data-workspace="music"]').click();
      document.getElementById('reset').click();
      selected.set('Muted trumpet', true);
      selected.set('Synthwave', false);
      renderSelections(); update();
      const beforeRemix = document.getElementById('output').value;
      document.getElementById('inspire').click();
      const keptPinnedMusic = selected.has('Muted trumpet') && selected.get('Muted trumpet') === true;
      const musicRemixedCount = selected.size;
      const musicBadge = document.getElementById('selection-count').textContent;
      document.getElementById('music-undo-btn').click();
      const musicUndoExact = document.getElementById('output').value === beforeRemix;

      document.querySelector('[data-workspace="art"]').click();
      draft().selected.clear();
      draft().selected.set('Window light', true);
      renderVisualSelection(); updateVisual();
      const beforeArtRemix = document.getElementById('visual-output').value;
      document.getElementById('visual-inspire').click();
      const keptPinnedArt = draft().selected.has('Window light') && draft().selected.get('Window light') === true;
      const artRemixedCount = draft().selected.size;
      document.getElementById('visual-undo-btn').click();
      const artUndoExact = document.getElementById('visual-output').value === beforeArtRemix;
      document.querySelector('[data-workspace="music"]').click();
      const elapsedMs = Number((performance.now() - t0).toFixed(2));
      return { keptPinnedMusic, musicRemixedCount, musicBadge, musicUndoExact, keptPinnedArt, artRemixedCount, artUndoExact, elapsedMs };
    `);
    assertCheck('Pin-aware Inspire / Remix preserves ★ pins & supports 1-click Undo (Music & Art)', inspireFlow.keptPinnedMusic && inspireFlow.musicRemixedCount >= 5 && inspireFlow.musicBadge.includes('★') && inspireFlow.musicUndoExact && inspireFlow.keptPinnedArt && inspireFlow.artRemixedCount >= 5 && inspireFlow.artUndoExact, `${inspireFlow.elapsedMs}ms, music=${inspireFlow.musicRemixedCount}, art=${inspireFlow.artRemixedCount}`);

    // 5e. Cross-Workspace Production Pack (Music + Art + Cinema Markdown & JSON compilation + Full-State Round-Trip Import/Undo)
    const packFlow = await cdp.eval(`
      const t0 = performance.now();
      const origMusic = document.getElementById('output').value;
      const origArt = computeVisualResult('art').result.text;
      const origCinema = computeVisualResult('cinema').result.text;
      document.getElementById('pack-toggle').click();
      document.getElementById('pack-project-title').value = 'Midnight Broadcast Pack';
      document.getElementById('pack-project-title').dispatchEvent(new Event('input', { bubbles: true }));
      const mdOut = document.getElementById('pack-output').value;
      const summary = document.getElementById('pack-summary').textContent;
      document.getElementById('pack-format').value = 'json';
      document.getElementById('pack-format').dispatchEvent(new Event('change', { bubbles: true }));
      const jsonOut = document.getElementById('pack-output').value;
      const parsed = JSON.parse(jsonOut);

      // Wipe all 3 workspaces, then import the exported Pack JSON back
      resetMusic();
      visualDrafts.art = blankVisual();
      visualDrafts.cinema = blankVisual();
      const wipedAll = !document.getElementById('output').value && !computeVisualResult('art').result.text && !computeVisualResult('cinema').result.text;
      const importedCount = importProductionPackObject(parsed);
      const restoredAll3 = document.getElementById('output').value === origMusic && computeVisualResult('art').result.text === origArt && computeVisualResult('cinema').result.text === origCinema;

      // Hostile malformed pack rejected cleanly without mutating state
      let rejectedBad = false;
      try { importProductionPackObject({ bad: true }); } catch { rejectedBad = true; }

      // Undo import restores wiped state, then re-import so downstream tests have data
      document.getElementById('pack-undo-btn').click();
      const undoWorked = !document.getElementById('output').value;
      importProductionPackObject(parsed);
      document.getElementById('pack-format').value = 'markdown';
      document.getElementById('pack-dialog').close();
      const printEnabled = !document.getElementById('pack-print').disabled;
      const elapsedMs = Number((performance.now() - t0).toFixed(2));
      return {
        elapsedMs,
        summary,
        printEnabled,
        hasAll3Md: mdOut.includes('## Music') && mdOut.includes('## Art') && mdOut.includes('## Cinema'),
        jsonValid: parsed.title === 'Midnight Broadcast Pack' && Object.keys(parsed.tracks).length === 3 && Boolean(parsed.studioStates),
        wipedAll, importedCount, restoredAll3, rejectedBad, undoWorked
      };
    `);
    assertCheck('Cross-Workspace Production Pack compiles Markdown/JSON, enables Print/PDF & round-trip restores all 3 workspaces with Undo', packFlow.hasAll3Md && packFlow.jsonValid && packFlow.printEnabled && packFlow.wipedAll && packFlow.importedCount === 3 && packFlow.restoredAll3 && packFlow.rejectedBad && packFlow.undoWorked && packFlow.elapsedMs < 80, `${packFlow.summary}, ${packFlow.elapsedMs}ms`);

    // 5f. Clear unpinned (with Undo) & Arrow-key palette tab navigation
    const pass3Run3Flow = await cdp.eval(`
      document.querySelector('[data-workspace="music"]').click();
      selected.clear();
      selected.set('Muted trumpet', true);
      selected.set('Synthwave', false);
      selected.set('Nocturnal', false);
      renderSelections(); update();
      const beforeClearSize = selected.size;
      const clearBtnVisible = !document.getElementById('clear-unpinned').hidden;
      document.getElementById('clear-unpinned').click();
      const afterClearOnlyPinned = selected.size === 1 && selected.has('Muted trumpet');
      const clearBtnHiddenAfter = document.getElementById('clear-unpinned').hidden;
      document.getElementById('music-undo-btn').click();
      const undoRestoredAll = selected.size === beforeClearSize;

      // ArrowRight / ArrowLeft across #categories
      const cats = [...document.querySelectorAll('#categories button')];
      cats[0].focus();
      cats[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const movedRight = document.activeElement === cats[1];
      cats[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      const movedLeft = document.activeElement === cats[0];

      return { clearBtnVisible, afterClearOnlyPinned, clearBtnHiddenAfter, undoRestoredAll, movedRight, movedLeft };
    `);
    assertCheck('Clear unpinned preserves ★ pins, auto-hides & supports 1-click Undo', pass3Run3Flow.clearBtnVisible && pass3Run3Flow.afterClearOnlyPinned && pass3Run3Flow.clearBtnHiddenAfter && pass3Run3Flow.undoRestoredAll);
    assertCheck('ArrowLeft/ArrowRight keyboard navigation works across palette tabs', pass3Run3Flow.movedRight && pass3Run3Flow.movedLeft);

    // 5g. Saved Custom Recipes (create, reset, apply from My custom recipes, delete)
    const customRecipeFlow = await cdp.eval(`
      document.querySelector('[data-workspace="music"]').click();
      selected.clear();
      selected.set('Muted trumpet', false);
      selected.set('Shellac crackle', false);
      renderSelections(); update();
      document.getElementById('music-save-recipe-toggle').click();
      const barVisible = !document.getElementById('music-recipe-bar').hidden;
      document.getElementById('music-recipe-name').value = 'Late Night Vinyl Jazz';
      document.getElementById('music-recipe-confirm').click();
      const hasCustomOption = [...document.getElementById('preset').options].some(o => o.value === 'custom:Late Night Vinyl Jazz');
      document.getElementById('reset').click();
      const clearedAfterReset = selected.size === 0;
      document.getElementById('preset').value = 'custom:Late Night Vinyl Jazz';
      document.getElementById('preset').dispatchEvent(new Event('change', { bubbles: true }));
      const appliedCustom = selected.has('Muted trumpet') && selected.has('Shellac crackle');
      const deleteBtnVisible = !document.getElementById('music-delete-recipe').hidden;
      document.getElementById('music-delete-recipe').click();
      const deletedCleanly = ![...document.getElementById('preset').options].some(o => o.value === 'custom:Late Night Vinyl Jazz');
      return { barVisible, hasCustomOption, clearedAfterReset, appliedCustom, deleteBtnVisible, deletedCleanly };
    `);
    assertCheck('Saved Custom Recipes create, apply after reset & delete cleanly', customRecipeFlow.barVisible && customRecipeFlow.hasCustomOption && customRecipeFlow.clearedAfterReset && customRecipeFlow.appliedCustom && customRecipeFlow.deleteBtnVisible && customRecipeFlow.deletedCleanly);

    // 6. Variant, Notion, and AI Handoff endpoint security + Local Key Manager
    const dialogsFlow = await cdp.eval(`
      document.getElementById('variant').click();
      document.getElementById('variant-generate').click();
      const variantRes = document.getElementById('variant-result').value;
      document.getElementById('variant-dialog').close();

      document.getElementById('notion').click();
      const notionCard = document.getElementById('notion-card').value;
      document.getElementById('notion-dialog').close();

      document.getElementById('handoff').click();
      const secChecks = {};
      const testUrl = (u) => {
        document.getElementById('lm-url').value = u;
        try { return { ok: true, href: localEndpoint('models').href }; }
        catch (e) { return { ok: false, err: e.message }; }
      };
      secChecks.loopbackOk = testUrl('http://127.0.0.1:1234').ok;
      secChecks.remoteHttpBlocked = !testUrl('http://example.com').ok;
      secChecks.remoteHttpsOk = testUrl('https://generativelanguage.googleapis.com/v1beta/openai').ok;
      secChecks.credsBlocked = !testUrl('https://user:pass@example.com').ok;

      // Key profile CRUD
      document.getElementById('lm-url').value = 'http://127.0.0.1:11434';
      document.getElementById('lm-model').value = 'gemma3:1b';
      document.getElementById('lm-profile-name').value = 'Test Ollama';
      document.getElementById('lm-profile-save').click();
      const savedCount = document.getElementById('lm-profile-select').options.length;
      document.getElementById('lm-profile-clear').click();
      document.getElementById('handoff-dialog').close();
      return { variantOk: variantRes.includes('Direction:'), notionOk: notionCard.includes('Music prompt'), secChecks, savedCount };
    `);
    assertCheck('Variant & Notion dialogs produce output', dialogsFlow.variantOk && dialogsFlow.notionOk);
    assertCheck('AI Handoff URL security rules enforced', dialogsFlow.secChecks.loopbackOk && dialogsFlow.secChecks.remoteHttpBlocked && dialogsFlow.secChecks.remoteHttpsOk && dialogsFlow.secChecks.credsBlocked && dialogsFlow.savedCount >= 1);

    // 7. Hostile / Torture Tests (10k payload, rapid switches, theme switch, corrupt localStorage)
    const torture = await cdp.eval(`
      const t0 = performance.now();
      const huge = Array.from({ length: 1000 }, (_, i) => 'noise-' + i).join(', ');
      const ex = document.getElementById('exclude');
      ex.value = huge;
      ex.dispatchEvent(new Event('input', { bubbles: true }));
      const revSrc = document.getElementById('rev-source');
      revSrc.value = '1940s big band, ' + huge;
      runLocalReverseAnalysis();
      const revLen = document.getElementById('rev-output').value.length;
      for (let i = 0; i < 15; i++) {
        document.querySelector('[data-workspace="' + ['art','cinema','music'][i % 3] + '"]').click();
      }
      for (const th of ['light', 'contrast', 'dark']) {
        document.getElementById('studio-theme').value = th;
        document.getElementById('studio-theme').dispatchEvent(new Event('change', { bubbles: true }));
      }
      const elapsedMs = Number((performance.now() - t0).toFixed(2));
      // Corrupt localStorage for reload test
      localStorage.setItem('music-prompt-studio-v1', '{corrupt json!!!');
      localStorage.setItem('creative-prompt-studio-art', '{corrupt');
      localStorage.setItem('creative-prompt-studio-appearance', 'not-json');
      localStorage.setItem('creative-prompt-studio-vault-v1', '{corrupt-vault');
      return { elapsedMs, revLen, budgetRespected: revLen <= 1000 };
    `);
    results.metrics.tortureMs = torture.elapsedMs;
    assertCheck('Hostile 10k payload + 15x rapid switch stays fast & within budget', torture.budgetRespected && torture.elapsedMs < 2000, `${torture.elapsedMs}ms, revLen=${torture.revLen}`);

    // Reload with corrupt localStorage
    await cdp.send('Page.reload');
    await cdp.eval(`
      await new Promise(r => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
      });
    `);
    const afterCorrupt = await cdp.eval(`
      return { ok: Boolean(document.getElementById('output')), count: document.getElementById('count').textContent };
    `);
    assertCheck('Recovers gracefully from corrupt localStorage', afterCorrupt.ok);

    // 8. Mobile 390x844 responsive zero-overflow check across all 3 workspaces
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const mobileAudit = await cdp.eval(`
      const overflow = {};
      for (const ws of ['music', 'art', 'cinema']) {
        document.querySelector('[data-workspace="' + ws + '"]').click();
        overflow[ws] = document.documentElement.scrollWidth - window.innerWidth;
      }
      document.querySelector('[data-workspace="music"]').click();
      return overflow;
    `);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
    assertCheck('Mobile 390x844 zero horizontal overflow (Music/Art/Cinema)', mobileAudit.music <= 0 && mobileAudit.art <= 0 && mobileAudit.cinema <= 0, JSON.stringify(mobileAudit));

    // Optional headless screenshot (load a nice recipe first so it's representative)
    if (screenshotPath) {
      await cdp.eval(`
        localStorage.clear();
        const preset = document.getElementById('preset');
        preset.value = '1940s wartime remote broadcast';
        preset.dispatchEvent(new Event('change', { bubbles: true }));
        const idea = document.getElementById('idea');
        idea.value = 'Late-night hotel ballroom remote broadcast, autumn 1943';
        idea.dispatchEvent(new Event('input', { bubbles: true }));
        const firstPin = document.querySelector('#selection .token button');
        if (firstPin) firstPin.click();
        window.scrollTo(0, 0);
      `);
      await new Promise(r => setTimeout(r, 150));
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(screenshotPath, Buffer.from(shot.data, 'base64'));
    }

    collectErrors();
    assertCheck('Zero console/runtime page errors', results.consoleErrors.length === 0 && results.pageErrors.length === 0, [...results.consoleErrors, ...results.pageErrors].join(' | '));
  } finally {
    if (cdp) cdp.close();
    try { proc.kill('SIGKILL'); } catch {}
    await new Promise(r => setTimeout(r, 200));
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
  return results;
}

const html = fs.readFileSync(INDEX_PATH, 'utf8');
const stat = staticChecks(html);
if (!stat.jsSyntaxOk) {
  console.error('JS SYNTAX ERROR:', stat.jsErrors.join(' | '));
  process.exit(1);
}
const browser = await runBrowserSuite();

const report = { static: stat, browser };
if (jsonOutput) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('=== Creative Prompt Studio Verify Report ===');
  console.log(`index.html: ${stat.bytes} bytes (${(stat.bytes / 1024).toFixed(1)} KB), ${stat.lines} lines`);
  console.log(`Visible version: ${stat.visibleVersion || 'NONE'}`);
  console.log(`Static: JS syntax=${stat.jsSyntaxOk ? 'OK' : 'FAIL'}, extScripts=${stat.externalScripts}, extStyles=${stat.externalStyles}, nativePopups=${stat.nativePopups}`);
  console.log(`Assets: dataURIs=${stat.dataUriCount} (unique=${stat.uniqueDataUriCount}, duplicateBytes=${stat.duplicateDataUriBytes}), prefers-reduced-motion=${stat.hasReducedMotion}, printCSS=${stat.hasPrintStylesheet}`);
  console.log(`Browser metrics: wallLoad=${browser.metrics.wallLoadMs}ms, DCL=${browser.metrics.dclMs}ms, load=${browser.metrics.loadMs}ms, musicFlow=${browser.metrics.musicFlowMs}ms, torture=${browser.metrics.tortureMs}ms, heroTopY=${browser.metrics.heroTopY}px, domNodes=${browser.metrics.domNodes}`);
  for (const c of browser.checks) {
    console.log(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.name}${c.detail ? ' — ' + c.detail : ''}`);
  }
  console.log(`Summary: ${browser.passed} passed, ${browser.failed} failed`);
}

if (!stat.jsSyntaxOk || stat.externalScripts > 0 || stat.externalStyles > 0 || stat.nativePopups > 0 || browser.failed > 0) {
  process.exit(1);
}
