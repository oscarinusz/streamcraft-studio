import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { STUDIO_CONFIG } from '../src/config.js';
import { THEMES } from '../src/themes.js';
import { WIDGETS, generateStreamElementsCss, generateWidgetHtml } from '../src/widgets/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIST_DIR = path.join(ROOT, 'dist');
const MARKETING_ASSETS = path.join(ROOT, 'marketing', 'assets');

function listFilesRecursive(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function inspectZipEntries(zipPath) {
  const psCommand = `
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}')
    try {
      $zip.Entries | Where-Object { $_.Name -ne '' } | ForEach-Object { $_.FullName }
    } finally {
      $zip.Dispose()
    }
  `;
  const stdout = execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCommand], {
    encoding: 'utf8',
  });
  return stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function verifyDocsSiteAndSeo() {
  const requiredFiles = [
    path.join(DOCS_DIR, 'index.html'),
    path.join(DOCS_DIR, 'styles.css'),
    path.join(DOCS_DIR, '.nojekyll'),
    path.join(DOCS_DIR, 'robots.txt'),
    path.join(DOCS_DIR, 'sitemap.xml'),
    path.join(DOCS_DIR, 'free-obs-countdown-timer.html'),
    path.join(DOCS_DIR, 'free-obs-goal-bar.html'),
    path.join(DOCS_DIR, 'free-obs-webcam-frame.html'),
    path.join(DOCS_DIR, 'obs-cyberpunk-lofi-overlays.html'),
    path.join(DOCS_DIR, 'assets', 'og-banner.png'),
    path.join(DOCS_DIR, 'assets', 'shot-1-themes-grid.png'),
    path.join(DOCS_DIR, 'assets', 'shot-2-widgets-showcase.png'),
    path.join(DOCS_DIR, 'assets', 'preview-animated-showcase.gif'),
    path.join(MARKETING_ASSETS, 'itch-cover-630x500.png'),
    path.join(MARKETING_ASSETS, 'payhip-cover-1280x720.png'),
    path.join(MARKETING_ASSETS, 'shot-3-live-studio.png'),
  ];
  for (const file of requiredFiles) {
    assert.ok(fs.existsSync(file), `Missing required asset or page: ${file}`);
    if (!file.endsWith('.nojekyll')) {
      assert.ok(fs.statSync(file).size > 0, `Empty required file: ${file}`);
    }
  }

  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes(STUDIO_CONFIG.links.payhipPro), 'index.html missing live Payhip URL');
  assert.ok(indexHtml.includes(STUDIO_CONFIG.links.itchPro), 'index.html missing live itch.io URL');
  assert.equal(STUDIO_CONFIG.links.checkoutReady, true, 'checkoutReady should be true');

  const jsFiles = listFilesRecursive(path.join(DOCS_DIR, 'src')).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length >= 12, `Expected at least 12 JS modules in docs/src, found ${jsFiles.length}`);
  for (const jsFile of jsFiles) {
    execFileSync(process.execPath, ['--check', jsFile], { stdio: 'pipe' });
  }
  console.log(`[PASS] docs/, 4 SEO pages, sitemap, 7 promo assets, and ${jsFiles.length} ES modules verified.`);
}

function verifyAll42WidgetsAnd6Css() {
  let count = 0;
  for (const theme of THEMES) {
    for (const widget of WIDGETS) {
      const cleanHtml = generateWidgetHtml(widget.id, theme.id, { previewWatermark: false });
      assert.ok(cleanHtml.startsWith('<!DOCTYPE html>'), `${theme.id}/${widget.id} missing DOCTYPE`);
      assert.ok(cleanHtml.includes('<style>') && cleanHtml.includes('</style>'), `${theme.id}/${widget.id} missing <style>`);
      assert.ok(cleanHtml.includes('<script>') && cleanHtml.includes('</script>'), `${theme.id}/${widget.id} missing <script>`);
      assert.ok(!/\bundefined\b/.test(cleanHtml), `${theme.id}/${widget.id} contains literal 'undefined'`);
      assert.ok(!cleanHtml.includes('PRO PREVIEW'), `${theme.id}/${widget.id} leaked watermark into clean export`);

      const strippedIsNaN = cleanHtml.replace(/Number\.isNaN/g, 'Number.isCheck');
      assert.ok(!/\bNaN\b/.test(strippedIsNaN), `${theme.id}/${widget.id} contains literal 'NaN'`);

      const scriptMatches = [...cleanHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
      assert.ok(scriptMatches.length >= 1, `${theme.id}/${widget.id} had zero inline script blocks`);
      for (const match of scriptMatches) {
        new vm.Script(match[1], { filename: `${theme.id}-${widget.id}.inline.js` });
      }

      const previewHtml = generateWidgetHtml(widget.id, theme.id, { previewWatermark: true });
      assert.ok(previewHtml.includes('PRO PREVIEW'), `${theme.id}/${widget.id} watermark failed to render when enabled`);

      count += 1;
    }

    const css = generateStreamElementsCss(theme);
    assert.ok(css.includes('.message-row') && css.includes(theme.primary), `Invalid CSS for theme ${theme.id}`);
  }
  assert.equal(count, 42, `Expected 42 widget combinations, verified ${count}`);
  console.log(`[PASS] All ${count} (6 themes × 7 widgets) HTML files + 6 StreamElements CSS themes compiled cleanly.`);
}

function verifyZipArchives() {
  const freeZip = path.join(DIST_DIR, 'StreamCraft-Free-Starter-v2.zip');
  const proZip = path.join(DIST_DIR, 'StreamCraft-Pro-All-Themes-v2.zip');

  assert.ok(fs.existsSync(freeZip) && fs.statSync(freeZip).size > 2000, 'Free v2 ZIP missing or too small');
  assert.ok(fs.existsSync(proZip) && fs.statSync(proZip).size > 10000, 'Pro v2 ZIP missing or too small');

  const freeEntries = inspectZipEntries(freeZip);
  const proEntries = inspectZipEntries(proZip);

  assert.equal(freeEntries.length, 8, `Expected 8 files in Free v2 ZIP, found ${freeEntries.length}: ${freeEntries.join(', ')}`);
  assert.equal(proEntries.length, 50, `Expected 50 files in Pro v2 ZIP, found ${proEntries.length}`);

  console.log(`[PASS] Free v2 ZIP verified (${freeEntries.length} files, ${fs.statSync(freeZip).size} bytes).`);
  console.log(`[PASS] Pro v2 ZIP verified (${proEntries.length} files, ${fs.statSync(proZip).size} bytes).`);
}

verifyDocsSiteAndSeo();
verifyAll42WidgetsAnd6Css();
verifyZipArchives();
console.log('ALL v2.0 VERIFICATION CHECKS PASSED.');
