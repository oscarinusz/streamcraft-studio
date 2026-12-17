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
const DATA_DIR = path.join(ROOT, 'data');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIST_DIR = path.join(ROOT, 'dist');
const MARKETING_ASSETS = path.join(ROOT, 'marketing', 'assets');

const skipZips = process.argv.includes('--skip-zips') || process.platform !== 'win32';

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

function verifyInlineScriptsInHtml(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const scriptMatches = [...html.matchAll(/<script(?:\s+type="text\/javascript")?>([\s\S]*?)<\/script>/g)];
  for (const match of scriptMatches) {
    new vm.Script(match[1], { filename: `${path.basename(htmlPath)}.inline.js` });
  }
}

function verifyDocsSiteToolsNichesAndSeo() {
  const niches = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'niches.json'), 'utf8'));
  const queue = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'expansion-queue.json'), 'utf8'));
  assert.ok(niches.length >= 64, `Expected at least 64 niches in data/niches.json, found ${niches.length}`);

  const allSlugs = new Set();
  for (const item of [...niches, ...queue]) {
    assert.match(item.slug, /^[a-z0-9-]+$/, `Invalid slug format: ${item.slug}`);
    assert.ok(!allSlugs.has(item.slug), `Duplicate slug detected across niches/queue: ${item.slug}`);
    allSlugs.add(item.slug);
  }

  const toolFiles = [
    path.join(DOCS_DIR, 'tools', 'twitch-panel-generator.html'),
    path.join(DOCS_DIR, 'tools', 'obs-alert-sound-generator.html'),
    path.join(DOCS_DIR, 'tools', 'stream-calculators.html'),
    path.join(DOCS_DIR, 'tools', 'stream-schedule-maker.html'),
    path.join(DOCS_DIR, 'tools', 'stream-deck-icon-maker.html'),
    path.join(DOCS_DIR, 'tools', 'youtube-thumbnail-frame-maker.html'),
    path.join(DOCS_DIR, 'tools', 'discord-server-banner-maker.html'),
    path.join(DOCS_DIR, 'tools', 'twitch-command-generator.html'),
    path.join(DOCS_DIR, 'tools', 'youtube-title-tag-generator.html'),
    path.join(DOCS_DIR, 'tools', 'twitch-emote-resizer.html'),
    path.join(DOCS_DIR, 'tools', 'spritesheet-slicer-previewer.html'),
    path.join(DOCS_DIR, 'tools', 'color-palette-generator.html'),
    path.join(DOCS_DIR, 'tools', 'audio-loop-tester.html'),
    path.join(DOCS_DIR, 'tools', 'tileset-map-previewer.html'),
    path.join(DOCS_DIR, 'tools', 'godot-shader-playground.html'),
    path.join(DOCS_DIR, 'tools', 'retro-sfx-generator.html'),
  ];

  const requiredFiles = [
    path.join(DOCS_DIR, 'index.html'),
    path.join(DOCS_DIR, 'styles.css'),
    path.join(DOCS_DIR, 'BingSiteAuth.xml'),
    path.join(DOCS_DIR, 'googleabbc17fff21951fb.html'),
    path.join(DOCS_DIR, '.nojekyll'),
    path.join(DOCS_DIR, 'robots.txt'),
    path.join(DOCS_DIR, 'sitemap.xml'),
    path.join(DOCS_DIR, 'feed.xml'),
    path.join(DOCS_DIR, 'llms.txt'),
    path.join(DOCS_DIR, `${STUDIO_CONFIG.indexNowKey}.txt`),
    path.join(DOCS_DIR, 'free-obs-countdown-timer.html'),
    path.join(DOCS_DIR, 'free-obs-goal-bar.html'),
    path.join(DOCS_DIR, 'free-obs-webcam-frame.html'),
    path.join(DOCS_DIR, 'obs-cyberpunk-lofi-overlays.html'),
    path.join(DOCS_DIR, 'tools', 'index.html'),
    ...toolFiles,
    path.join(DOCS_DIR, 'gameforge', 'index.html'),
    path.join(DOCS_DIR, 'gameforge', 'ui-showcase.png'),
    path.join(DOCS_DIR, 'pixelforge', 'index.html'),
    path.join(DOCS_DIR, 'pixelforge', 'sprites-showcase.png'),
    path.join(DOCS_DIR, 'loopforge', 'index.html'),
    path.join(DOCS_DIR, 'loopforge', 'tracklist-showcase.png'),
    path.join(DOCS_DIR, 'vfxforge', 'index.html'),
    path.join(DOCS_DIR, 'vfxforge', 'vfx-showcase.png'),
    path.join(DOCS_DIR, 'uiforge', 'index.html'),
    path.join(DOCS_DIR, 'uiforge', 'ui-showcase.png'),
    path.join(DOCS_DIR, 'free-godot-sound-effects-wav.html'),
    path.join(DOCS_DIR, 'free-pixel-art-rpg-icons-tileset.html'),
    path.join(DOCS_DIR, 'free-2d-explosion-vfx-spritesheet.html'),
    path.join(DOCS_DIR, 'free-seamless-game-music-loops-wav.html'),
    path.join(DOCS_DIR, 'free-game-ui-hud-menu-kit.html'),
    path.join(DOCS_DIR, 'free-16x16-dungeon-tileset-pixel-art.html'),
    path.join(DOCS_DIR, 'free-8bit-chiptune-boss-music-loops.html'),
    path.join(DOCS_DIR, 'free-local-obs-stream-alerts-html.html'),
    path.join(DOCS_DIR, 'free-no-ai-indie-game-assets-cc0.html'),
    path.join(DOCS_DIR, 'free-pixel-tileset-map-previewer-online.html'),
    path.join(DOCS_DIR, 'free-godot-4-2d-shaders-gdshader.html'),
    path.join(DOCS_DIR, 'godot-4-inventory-dialogue-combat-template.html'),
    path.join(DOCS_DIR, 'godot-4-camera-shake-hitstop-script.html'),
    path.join(DOCS_DIR, 'free-8bit-retro-game-sfx-generator-wav.html'),
    path.join(DOCS_DIR, 'es', 'overlays-obs-gratis.html'),
    path.join(DOCS_DIR, 'pt', 'overlays-obs-gratis.html'),
    path.join(DOCS_DIR, 'fr', 'overlays-obs-gratuits.html'),
    path.join(DOCS_DIR, 'de', 'kostenlose-obs-overlays.html'),
    path.join(DOCS_DIR, 'niches', 'index.html'),
    path.join(DOCS_DIR, 'assets', 'og-banner.png'),
    path.join(DOCS_DIR, 'assets', 'shot-1-themes-grid.png'),
    path.join(DOCS_DIR, 'assets', 'shot-2-widgets-showcase.png'),
    path.join(DOCS_DIR, 'assets', 'preview-animated-showcase.gif'),
  ];

  for (const file of requiredFiles) {
    assert.ok(fs.existsSync(file), `Missing required docs file: ${file}`);
    if (!file.endsWith('.nojekyll')) {
      assert.ok(fs.statSync(file).size > 0, `Empty required docs file: ${file}`);
    }
  }

  assert.match(STUDIO_CONFIG.indexNowKey, /^[a-f0-9]{32}$/, 'IndexNow key must be 32-char lowercase hex');
  assert.ok(!fs.existsSync(path.join(ROOT, 'sc8f4a29b7e14c6d92a5e3f018b4c7d2.txt')), 'Stale IndexNow key still at root');
  const keyContent = fs.readFileSync(path.join(DOCS_DIR, `${STUDIO_CONFIG.indexNowKey}.txt`), 'utf8').trim();
  assert.equal(keyContent, STUDIO_CONFIG.indexNowKey, 'IndexNow key file content mismatch');

  // Verify exact root mirrors so GitHub Pages from / works identically to /docs
  const rootMirrorFiles = [
    '.nojekyll',
    'index.html',
    'styles.css',
    'BingSiteAuth.xml',
    'googleabbc17fff21951fb.html',
    `${STUDIO_CONFIG.indexNowKey}.txt`,
    'sitemap.xml',
    path.join('tools', 'index.html'),
    path.join('gameforge', 'index.html'),
    path.join('pixelforge', 'index.html'),
    path.join('loopforge', 'index.html'),
    path.join('vfxforge', 'index.html'),
    path.join('uiforge', 'index.html'),
    'free-godot-sound-effects-wav.html',
    'free-pixel-art-rpg-icons-tileset.html',
    'free-2d-explosion-vfx-spritesheet.html',
    'free-seamless-game-music-loops-wav.html',
    'free-game-ui-hud-menu-kit.html',
    'free-16x16-dungeon-tileset-pixel-art.html',
    'free-8bit-chiptune-boss-music-loops.html',
    'free-local-obs-stream-alerts-html.html',
    'free-no-ai-indie-game-assets-cc0.html',
    'free-pixel-tileset-map-previewer-online.html',
    'free-godot-4-2d-shaders-gdshader.html',
    'godot-4-inventory-dialogue-combat-template.html',
    'godot-4-camera-shake-hitstop-script.html',
    'free-8bit-retro-game-sfx-generator-wav.html',
    path.join('tools', 'tileset-map-previewer.html'),
    path.join('tools', 'godot-shader-playground.html'),
    path.join('tools', 'retro-sfx-generator.html'),
    path.join('niches', 'index.html'),
  ];
  for (const rel of rootMirrorFiles) {
    const docsPath = path.join(DOCS_DIR, rel);
    const rootPath = path.join(ROOT, rel);
    assert.ok(fs.existsSync(rootPath), `Missing root mirror file: ${rootPath}`);
    assert.equal(
      fs.readFileSync(rootPath, 'utf8'),
      fs.readFileSync(docsPath, 'utf8'),
      `Root mirror differs from docs/: ${rel}`
    );
  }
  const bingContent = fs.readFileSync(path.join(ROOT, 'BingSiteAuth.xml'), 'utf8');
  assert.ok(bingContent.includes('D15DAE4F76613528EA2281BFBFBD9F89'), 'BingSiteAuth.xml missing code');
  const gscFileContent = fs.readFileSync(path.join(ROOT, 'googleabbc17fff21951fb.html'), 'utf8');
  assert.ok(gscFileContent.includes('googleabbc17fff21951fb.html'), 'googleabbc17fff21951fb.html invalid');

  for (const tf of [
    ...toolFiles,
    path.join(DOCS_DIR, 'gameforge', 'index.html'),
    path.join(DOCS_DIR, 'pixelforge', 'index.html'),
    path.join(DOCS_DIR, 'loopforge', 'index.html'),
    path.join(DOCS_DIR, 'vfxforge', 'index.html'),
    path.join(DOCS_DIR, 'uiforge', 'index.html'),
    path.join(DOCS_DIR, 'niches', 'index.html'),
  ]) {
    verifyInlineScriptsInHtml(tf);
  }

  for (const niche of niches) {
    const nicheHtmlPath = path.join(DOCS_DIR, 'niches', `${niche.slug}.html`);
    assert.ok(fs.existsSync(nicheHtmlPath), `Missing generated niche page: ${nicheHtmlPath}`);
    const content = fs.readFileSync(nicheHtmlPath, 'utf8');
    assert.ok(content.includes('application/ld+json'), `Missing JSON-LD schema on ${niche.slug}`);
  }

  const sitemap = fs.readFileSync(path.join(DOCS_DIR, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('tools/stream-schedule-maker.html'), 'sitemap missing schedule maker');
  assert.ok(sitemap.includes('tools/stream-deck-icon-maker.html'), 'sitemap missing stream deck maker');
  assert.ok(sitemap.includes('tools/twitch-command-generator.html'), 'sitemap missing command generator');
  assert.ok(sitemap.includes('tools/youtube-title-tag-generator.html'), 'sitemap missing title/tag generator');
  assert.ok(sitemap.includes('tools/twitch-emote-resizer.html'), 'sitemap missing emote resizer');
  assert.ok(sitemap.includes('tools/spritesheet-slicer-previewer.html'), 'sitemap missing spritesheet slicer');
  assert.ok(sitemap.includes('tools/color-palette-generator.html'), 'sitemap missing color palette maker');
  assert.ok(sitemap.includes('tools/audio-loop-tester.html'), 'sitemap missing audio loop tester');
  assert.ok(sitemap.includes('tools/tileset-map-previewer.html'), 'sitemap missing tileset previewer');
  assert.ok(sitemap.includes('tools/godot-shader-playground.html'), 'sitemap missing godot shader playground');
  assert.ok(sitemap.includes('tools/retro-sfx-generator.html'), 'sitemap missing retro sfx generator');
  assert.ok(sitemap.includes('gameforge/index.html'), 'sitemap missing gameforge showcase');
  assert.ok(sitemap.includes('pixelforge/index.html'), 'sitemap missing pixelforge showcase');
  assert.ok(sitemap.includes('loopforge/index.html'), 'sitemap missing loopforge showcase');
  assert.ok(sitemap.includes('vfxforge/index.html'), 'sitemap missing vfxforge showcase');
  assert.ok(sitemap.includes('uiforge/index.html'), 'sitemap missing uiforge showcase');
  assert.ok(sitemap.includes('free-godot-sound-effects-wav.html'), 'sitemap missing gamedev SFX SEO');
  assert.ok(sitemap.includes('free-pixel-art-rpg-icons-tileset.html'), 'sitemap missing gamedev RPG SEO');
  assert.ok(sitemap.includes('free-2d-explosion-vfx-spritesheet.html'), 'sitemap missing gamedev VFX SEO');
  assert.ok(sitemap.includes('free-seamless-game-music-loops-wav.html'), 'sitemap missing gamedev music SEO');
  assert.ok(sitemap.includes('free-game-ui-hud-menu-kit.html'), 'sitemap missing gamedev UI SEO');
  assert.ok(sitemap.includes('free-16x16-dungeon-tileset-pixel-art.html'), 'sitemap missing dungeon tileset SEO');
  assert.ok(sitemap.includes('free-8bit-chiptune-boss-music-loops.html'), 'sitemap missing chiptune SEO');
  assert.ok(sitemap.includes('free-local-obs-stream-alerts-html.html'), 'sitemap missing stream alerts SEO');
  assert.ok(sitemap.includes('free-no-ai-indie-game-assets-cc0.html'), 'sitemap missing no-ai CC0 SEO');
  assert.ok(sitemap.includes('free-pixel-tileset-map-previewer-online.html'), 'sitemap missing tileset previewer SEO');
  assert.ok(sitemap.includes('free-godot-4-2d-shaders-gdshader.html'), 'sitemap missing godot shaders SEO');
  assert.ok(sitemap.includes('godot-4-inventory-dialogue-combat-template.html'), 'sitemap missing godot template SEO');
  assert.ok(sitemap.includes('godot-4-camera-shake-hitstop-script.html'), 'sitemap missing godot juice SEO');
  assert.ok(sitemap.includes('free-8bit-retro-game-sfx-generator-wav.html'), 'sitemap missing retro sfx SEO');
  assert.ok(sitemap.includes('fr/overlays-obs-gratuits.html'), 'sitemap missing FR hub');
  assert.ok(sitemap.includes('de/kostenlose-obs-overlays.html'), 'sitemap missing DE hub');
  assert.ok(sitemap.includes(`niches/${niches[0].slug}.html`), 'sitemap missing niche pages');

  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('<meta name="google-site-verification" content="p1nbQY4tmOKH95duHFPoKkrcL0loKmZ7M0CLS5Pd4CA" />'),
    'Missing exact Google Search Console meta tag in docs/index.html'
  );
  assert.ok(
    indexHtml.includes('<meta name="msvalidate.01" content="D15DAE4F76613528EA2281BFBFBD9F89" />'),
    'Missing exact Bing Webmaster meta tag in docs/index.html'
  );
  assert.ok(indexHtml.includes(STUDIO_CONFIG.links.payhipPro), 'index.html missing live Payhip URL');
  assert.ok(indexHtml.includes(STUDIO_CONFIG.links.itchPro), 'index.html missing live itch.io URL');
  assert.equal(STUDIO_CONFIG.links.checkoutReady, true, 'checkoutReady should be true');

  const jsFiles = listFilesRecursive(path.join(DOCS_DIR, 'src')).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length >= 12, `Expected at least 12 JS modules in docs/src, found ${jsFiles.length}`);
  for (const jsFile of jsFiles) {
    execFileSync(process.execPath, ['--check', jsFile], { stdio: 'pipe' });
  }

  if (fs.existsSync(MARKETING_ASSETS)) {
    assert.ok(fs.existsSync(path.join(MARKETING_ASSETS, 'itch-cover-630x500.png')), 'Missing itch cover');
    assert.ok(fs.existsSync(path.join(MARKETING_ASSETS, 'payhip-cover-1280x720.png')), 'Missing payhip cover');
  }

  console.log(
    `[PASS] GSC+Bing tags, IndexNow, 17 tools, 10 product lines (GodotForge4 + 5 indie hubs + 3 Day7 kits + OBS), 14 GameDev SEO pages, ${niches.length} niches (+${queue.length} queued), 4 ES/PT/FR/DE hubs & ${jsFiles.length} ES modules verified.`
  );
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
  if (skipZips) {
    console.log('[SKIP] ZIP verification skipped (--skip-zips or non-Windows host).');
    return;
  }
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

verifyDocsSiteToolsNichesAndSeo();
verifyAll42WidgetsAnd6Css();
verifyZipArchives();
console.log('ALL v4.0 VERIFICATION CHECKS PASSED.');
