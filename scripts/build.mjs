import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUDIO_CONFIG } from '../src/config.js';
import { THEMES } from '../src/themes.js';
import { WIDGETS, generateStreamElementsCss, generateWidgetHtml } from '../src/widgets/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const SRC_DIR = path.join(ROOT, 'src');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIST_DIR = path.join(ROOT, 'dist');
const STAGING_DIR = path.join(DIST_DIR, 'staging');
const MARKETING_ASSETS_DIR = path.join(ROOT, 'marketing', 'assets');

function cleanDocsKeepingAssets() {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  for (const entry of fs.readdirSync(DOCS_DIR, { withFileTypes: true })) {
    if (entry.name === 'assets') continue;
    fs.rmSync(path.join(DOCS_DIR, entry.name), { recursive: true, force: true });
  }
  fs.mkdirSync(path.join(DOCS_DIR, 'assets'), { recursive: true });
}

function cleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const README_OBS_SETUP = `StreamCraft Studio v2.0 — Quick OBS Studio / Streamlabs Setup Guide
===================================================================

1. Extract this ZIP anywhere safe on your computer (for example, Documents\\StreamCraft\\).
2. Open OBS Studio -> go to the Scene you want -> under Sources click "+" -> "Browser".
3. Name your source (e.g. "Starting Soon", "Goal Bar", or "Subathon Timer").
4. Check "Local file" and click "Browse" to select the .html widget file.
5. Set the recommended Width & Height:
   - scene-screen.html   -> 1920 x 1080
   - webcam-frame.html   -> 1280 x 720 (or 960 x 720 with ?ratio=4:3)
   - goal-bar.html       -> 800 x 160
   - social-rotator.html -> 520 x 110
   - subathon-timer.html -> 640 x 180
   - live-ticker.html    -> 1920 x 76
   - chat-box-theme.html -> 480 x 620

StreamElements / Streamlabs Custom Chat CSS (Pro Suite):
Open streamelements-css/<theme>-chat.css and paste it directly into your StreamElements
or Streamlabs Chat Box Custom CSS editor for instant matching chat bubbles!

Dynamic URL Query Overrides (Optional):
- Scene Screen:   ?title=STARTING%20SOON&subtitle=Grab%20a%20coffee&mins=5&channel=YOURNAME
- Goal Bar:       ?label=Sub%20Goal&current=42&target=50&unit=Subs
- Socials:        ?interval=4&twitch=yourname&youtube=@yourname&discord=discord.gg/code
- Webcam Frame:   ?channel=YOURNAME&tagline=LIVE&ratio=16:9
- Subathon Timer: ?hours=2&mins=30&label=SUBATHON%20TIMER&bonus=%2B5m%20per%20Sub
- Live Ticker:    ?badge=LIVE%20FEED&messages=Schedule%20Fri|Join%20Discord&speed=22
- Chat Box Theme: ?channel=YOURNAME&speed=2.5

Zero cloud lag. Zero subscriptions. Enjoy your streams!
`;

const LICENSE_COMMERCIAL = `StreamCraft Studio — Pro Commercial License
==========================================

This Pro Suite license grants the purchaser a non-exclusive, worldwide, perpetual license to:
1. Use all 42 StreamCraft Studio HTML widgets and 6 CSS themes across unlimited personal and monetized channels (Twitch, YouTube, Kick, etc.).
2. Install and customize these widgets for paying streaming/broadcast clients or agency productions.
3. Modify the HTML/CSS/JS source files for personal or client broadcasts.

Restrictions:
- You may NOT redistribute, repackage, or resell the raw templates/ZIP archives as standalone digital assets or competing overlay packs.
`;

const SEO_PAGES = [
  {
    filename: 'free-obs-countdown-timer.html',
    title: 'Free OBS Countdown & Subathon Timer Widget (No Plugins)',
    description:
      'Download a zero-lag HTML countdown screen and transparent Subathon / Pomodoro timer for OBS Studio. Customize colors, minutes, and text live in your browser.',
    h1: 'Free OBS Countdown & Subathon Timer HTML Widget',
    lead: 'Drop a crisp animated Starting Soon timer or transparent HH:MM:SS Subathon / Pomodoro clock directly into OBS Browser Source — 100% local, zero cloud lag.',
    widgetId: 'subathon-timer',
    themeId: 'minimal-glass',
    ctaLabel: 'Customize Countdown & Subathon Timer Free',
    image: './assets/shot-2-widgets-showcase.png',
    bullets: [
      'Works as a Local File in OBS Studio & Streamlabs Desktop (640 × 180 or 1920 × 1080)',
      'Supports Subathon (+5m hover hotkey), Pomodoro focus sessions, and Starting Soon screens',
      'URL parameter overrides (?hours=2&mins=30&label=SUBATHON)',
      'Upgrade to 6 full visual themes (Cyberpunk, Lofi Café, Obsidian RPG, Retro CRT, Tactical) in Pro Suite',
    ],
  },
  {
    filename: 'free-obs-goal-bar.html',
    title: 'Free Transparent OBS Goal Bar Widget (Followers, Subs, Tips)',
    description:
      'Clean frosted-glass animated Follower & Sub Goal Bar for OBS Studio and Streamlabs. Transparent background, smooth shimmer fill, and instant URL number updates.',
    h1: 'Free Transparent OBS Follower & Sub Goal Bar',
    lead: 'Track followers, subscribers, or stream milestones with an ultra-smooth transparent progress bar that runs completely locally inside OBS.',
    widgetId: 'goal-bar',
    themeId: 'minimal-glass',
    ctaLabel: 'Customize Your Free Goal Bar Now',
    image: './assets/shot-2-widgets-showcase.png',
    bullets: [
      'True transparent background (800 × 160 recommended OBS Browser Source)',
      'Celebration pulse automatically triggers when your goal hits 100%',
      'Update live progress effortlessly using URL query parameters (?current=420&target=500)',
      'Unlock 5 matching animated themes in the 48-file Pro Suite',
    ],
  },
  {
    filename: 'free-obs-webcam-frame.html',
    title: 'Free Glowing OBS Webcam Frame Overlay (16:9 & 4:3 Transparent)',
    description:
      'Transparent-center animated webcam border frame for OBS Studio. Includes pulsing LIVE indicator, custom nameplate, and instant 16:9 or 4:3 toggle.',
    h1: 'Free Glowing OBS Webcam Frame (16:9 & 4:3)',
    lead: 'Give your camera feed an instant broadcast-grade animated border, pulsing LIVE pill, and crisp custom nameplate without touching Photoshop or After Effects.',
    widgetId: 'webcam-frame',
    themeId: 'minimal-glass',
    ctaLabel: 'Customize Free Webcam Frame',
    image: './assets/shot-2-widgets-showcase.png',
    bullets: [
      '100% transparent inner viewport so your webcam feed sits cleanly behind it',
      'Instant 16:9 (1280 × 720) and 4:3 (960 × 720) aspect ratio switching',
      'Animated conic-gradient border sweep with zero external images or heavy video files',
      'Match your Webcam Frame with Scenes, Chat CSS, Ticker & Goal Bar in the Pro Suite',
    ],
  },
  {
    filename: 'obs-cyberpunk-lofi-overlays.html',
    title: 'Cyberpunk, Cozy Lofi, RPG & Retro CRT OBS Overlay Pack',
    description:
      'Explore all 6 animated StreamCraft OBS themes: Cyberpunk Neon, Cozy Lofi Café, Obsidian RPG, Retro CRT Arcade, Tactical Esports, and Minimal Glass (42 HTML widgets + 6 Chat CSS).',
    h1: '6 Complete Animated OBS Themes — Cyberpunk, Lofi, RPG, CRT & Esports',
    lead: 'Preview every single theme interactively in your browser. One cohesive pack covering Scenes, Webcam Frames, Goal Bars, Subathon Timers, Tickers, Social Rotators & StreamElements Chat CSS.',
    widgetId: 'scene-screen',
    themeId: 'cyberpunk-neon',
    ctaLabel: 'Preview Cyberpunk & Lofi Themes Live',
    image: './assets/shot-1-themes-grid.png',
    bullets: [
      '42 standalone zero-lag OBS HTML widgets + 6 StreamElements / Streamlabs Chat CSS sheets',
      'Includes Cyberpunk Neon, Cozy Lofi Café, Obsidian RPG, Retro CRT Arcade, Tactical Esports & Minimal Glass',
      'Commercial license included — use on unlimited channels or client setups',
      'One-time payment (19€ via Payhip or $19 on itch.io with instant PayPal checkout)',
    ],
  },
];

function renderSeoPage(page) {
  const canonical = `${STUDIO_CONFIG.links.liveSiteUrl}${page.filename}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${page.title} | StreamCraft Studio</title>
  <meta name="description" content="${page.description}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${page.title}" />
  <meta property="og:description" content="${page.description}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${STUDIO_CONFIG.links.liveSiteUrl}assets/og-banner.png" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="./index.html" class="brand">
        <span class="brand-mark">SC</span>
        <span class="brand-text">StreamCraft <small>Studio</small></span>
      </a>
      <div class="topbar-actions">
        <a href="./index.html?widget=${page.widgetId}&theme=${page.themeId}#studio" class="btn btn-secondary btn-sm">Open Studio</a>
        <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Get Pro — 19€</a>
      </div>
    </div>
  </header>

  <main>
    <section class="seo-hero">
      <div class="container">
        <div class="hero-pill">StreamCraft OBS Guide • Zero Cloud Lag</div>
        <h1>${page.h1}</h1>
        <p class="hero-sub">${page.lead}</p>
        <div class="hero-cta">
          <a href="./index.html?widget=${page.widgetId}&theme=${page.themeId}#studio" class="btn btn-primary btn-lg">${page.ctaLabel}</a>
          <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">Unlock All 6 Pro Themes (19€)</a>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="seo-box">
        <img src="${page.image}" alt="${page.h1}" class="seo-showcase-img" loading="lazy" />
        <h2>Why Streamers Use StreamCraft Local HTML Widgets</h2>
        <ul>
          ${page.bullets.map((b) => `<li>${b}</li>`).join('\n          ')}
        </ul>
        <h2>How to Add to OBS Studio in 30 Seconds</h2>
        <p>1. Open the <a href="./index.html?widget=${page.widgetId}&theme=${page.themeId}#studio" style="color: var(--accent);">Live Customizer</a> and edit your text, timer, or handles.</p>
        <p>2. Click Download (.html) for free Minimal Glass, or grab all 6 themes via <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">Payhip</a> or <a href="${STUDIO_CONFIG.links.itchPro}" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">itch.io</a>.</p>
        <p>3. In OBS Studio, click <strong>+ → Browser → Local file</strong> and pick your saved <code>.html</code> file.</p>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 StreamCraft Studio — Zero-Lag OBS Widgets</span>
      <a href="./index.html">Back to Main Studio ↑</a>
    </div>
  </footer>
</body>
</html>`;
}

function buildSitemapXml() {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  const urls = [base, ...SEO_PAGES.map((p) => `${base}${p.filename}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><changefreq>weekly</changefreq></url>`).join('\n')}
</urlset>
`;
}

function compressFolderToZip(sourceDir, zipPath) {
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }
  const srcPattern = path.join(sourceDir, '*');
  const psCommand = `Compress-Archive -Path '${srcPattern.replace(/'/g, "''")}' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`;
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCommand], {
    stdio: 'inherit',
  });
}

function build() {
  console.log('1/5 Building GitHub Pages site, SEO pages & sitemap in docs/...');
  cleanDocsKeepingAssets();
  fs.copyFileSync(path.join(SITE_DIR, 'index.html'), path.join(DOCS_DIR, 'index.html'));
  fs.copyFileSync(path.join(SITE_DIR, 'styles.css'), path.join(DOCS_DIR, 'styles.css'));
  copyRecursive(SRC_DIR, path.join(DOCS_DIR, 'src'));
  fs.writeFileSync(path.join(DOCS_DIR, '.nojekyll'), '');

  for (const page of SEO_PAGES) {
    fs.writeFileSync(path.join(DOCS_DIR, page.filename), renderSeoPage(page), 'utf8');
  }
  fs.writeFileSync(
    path.join(DOCS_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${STUDIO_CONFIG.links.liveSiteUrl}sitemap.xml\n`,
    'utf8'
  );
  fs.writeFileSync(path.join(DOCS_DIR, 'sitemap.xml'), buildSitemapXml(), 'utf8');

  // Sync marketing web assets into docs/assets if already generated
  if (fs.existsSync(MARKETING_ASSETS_DIR)) {
    for (const assetName of ['og-banner.png', 'shot-1-themes-grid.png', 'shot-2-widgets-showcase.png', 'preview-animated-showcase.gif']) {
      const srcAsset = path.join(MARKETING_ASSETS_DIR, assetName);
      if (fs.existsSync(srcAsset)) {
        fs.copyFileSync(srcAsset, path.join(DOCS_DIR, 'assets', assetName));
      }
    }
  }

  console.log('2/5 Removing old v1 archives and generating 42 widgets + 6 CSS in staging...');
  fs.mkdirSync(DIST_DIR, { recursive: true });
  for (const oldFile of ['StreamCraft-Free-Starter-v1.zip', 'StreamCraft-Pro-All-Themes-v1.zip']) {
    const oldPath = path.join(DIST_DIR, oldFile);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  cleanDir(STAGING_DIR);
  const freeStage = path.join(STAGING_DIR, 'free');
  const proStage = path.join(STAGING_DIR, 'pro');
  const proCssDir = path.join(proStage, 'streamelements-css');
  fs.mkdirSync(freeStage, { recursive: true });
  fs.mkdirSync(proStage, { recursive: true });
  fs.mkdirSync(proCssDir, { recursive: true });

  // Free Starter v2 ZIP: Minimal Glass (7 widgets) + README = 8 files
  const freeTheme = THEMES.find((t) => t.tier === 'free') || THEMES[0];
  for (const widget of WIDGETS) {
    const html = generateWidgetHtml(widget.id, freeTheme.id, { previewWatermark: false });
    fs.writeFileSync(path.join(freeStage, `${freeTheme.id}-${widget.fileSlug}.html`), html, 'utf8');
  }
  fs.writeFileSync(path.join(freeStage, 'README-OBS-SETUP.txt'), README_OBS_SETUP, 'utf8');

  // Pro All-Themes v2 ZIP: 6 themes x 7 widgets (42) + 6 CSS + README + LICENSE = 50 files
  for (const theme of THEMES) {
    const themeFolder = path.join(proStage, theme.id);
    fs.mkdirSync(themeFolder, { recursive: true });
    for (const widget of WIDGETS) {
      const html = generateWidgetHtml(widget.id, theme.id, { previewWatermark: false });
      fs.writeFileSync(path.join(themeFolder, `${widget.fileSlug}.html`), html, 'utf8');
    }
    fs.writeFileSync(path.join(proCssDir, `${theme.id}-chat.css`), generateStreamElementsCss(theme), 'utf8');
  }
  fs.writeFileSync(path.join(proStage, 'README-OBS-SETUP.txt'), README_OBS_SETUP, 'utf8');
  fs.writeFileSync(path.join(proStage, 'LICENSE-COMMERCIAL.txt'), LICENSE_COMMERCIAL, 'utf8');

  console.log('3/5 Packaging v2.0 release ZIP archives in dist/...');
  const freeZip = path.join(DIST_DIR, 'StreamCraft-Free-Starter-v2.zip');
  const proZip = path.join(DIST_DIR, 'StreamCraft-Pro-All-Themes-v2.zip');
  compressFolderToZip(freeStage, freeZip);
  compressFolderToZip(proStage, proZip);

  console.log('4/5 Cleaning staging directory...');
  fs.rmSync(STAGING_DIR, { recursive: true, force: true });

  console.log('5/5 Build complete:');
  console.log(` - ${path.join(DOCS_DIR, 'index.html')} (+ ${SEO_PAGES.length} SEO pages)`);
  console.log(` - ${freeZip}`);
  console.log(` - ${proZip}`);
}

build();
