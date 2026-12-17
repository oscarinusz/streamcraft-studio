import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUDIO_CONFIG } from '../src/config.js';
import { THEMES, getThemeById } from '../src/themes.js';
import { WIDGETS, generateStreamElementsCss, generateWidgetHtml, getWidgetById } from '../src/widgets/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const SRC_DIR = path.join(ROOT, 'src');
const DATA_DIR = path.join(ROOT, 'data');
const DOCS_DIR = path.join(ROOT, 'docs');
const DIST_DIR = path.join(ROOT, 'dist');
const STAGING_DIR = path.join(DIST_DIR, 'staging');
const MARKETING_ASSETS_DIR = path.join(ROOT, 'marketing', 'assets');

const skipZips = process.argv.includes('--skip-zips') || process.platform !== 'win32';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cleanDocsKeepingAssets() {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  for (const entry of fs.readdirSync(DOCS_DIR, { withFileTypes: true })) {
    if (entry.name === 'assets' || entry.name === 'status.json') continue;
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

const README_OBS_SETUP = `StreamCraft Studio v3.0 — Quick OBS Studio / Streamlabs Setup Guide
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
  {
    filename: 'free-godot-sound-effects-wav.html',
    kind: 'gamedev',
    title: 'Free Godot & Unity Sound Effects (.WAV) + 100-SFX Commercial Kit',
    description:
      'Audition and download free CC0 44.1 kHz .WAV UI clicks, coins, sword impacts & magic SFX for Godot and Unity, or unlock all 160 SFX + UI assets.',
    h1: 'Free Godot & Unity Game Sound Effects (.WAV CC0)',
    lead: 'Drop normalized 44.1 kHz 16-bit PCM .WAV sound effects straight into Godot AudioStreamPlayer, Unity, GameMaker, or HTML5 — zero royalties.',
    ctaHref: './gameforge/index.html',
    ctaLabel: 'Audition & Download Free .WAV SFX',
    proHref: 'https://payhip.com/b/ivjMY',
    proLabel: 'Get All 6 Packs (19€ Mega Bundle)',
    image: './gameforge/ui-showcase.png',
    bullets: [
      '18 live browser-synthesized 44.1 kHz .WAV SFX samples ready for 1-click free download',
      'Pro GameForge Kit includes 100 studio-clean WAV SFX (-1 dBFS) + 60 transparent HUD PNGs across 3 themes',
      'Full CC0 free starter samples + royalty-free commercial license in Pro',
      'Save 69% with the 19 EUR 6-Pack Mega Bundle on Payhip & itch.io',
    ],
  },
  {
    filename: 'free-pixel-art-rpg-icons-tileset.html',
    kind: 'gamedev',
    title: 'Free 16x16 & 32x32 Pixel Art RPG Icons & Dungeon Tileset (Godot / Unity)',
    description:
      'Inspect crisp 16x16 & 32x32 pixel-art swords, shields, potions, gems & dungeon/overworld tiles live in your browser and export free CC0 PNGs.',
    h1: 'Free Pixel Art RPG Icons & Seamless Dungeon Tileset (16×16 / 32×32)',
    lead: 'Razor-sharp nearest-neighbor pixel art RPG icons and tileable Dungeon Stone & Overworld Forest tilesets with atlas.json ready for Godot TileMap & Unity.',
    ctaHref: './pixelforge/index.html',
    ctaLabel: 'Inspect & Export Free Pixel PNGs',
    proHref: 'https://payhip.com/b/n17Ro',
    proLabel: 'Unlock All 128 RPG Sprites (7€)',
    image: './pixelforge/sprites-showcase.png',
    bullets: [
      '80 unique RPG Icons at 16x16, 32x32 & 64x64 transparent PNG (Weapons, Armor, Potions, Gems, Props)',
      '48 seamless 16x16 & 32x32 Dungeon Stone & Overworld Forest tiles with master spritesheets',
      'Includes atlas.json sprite coordinate map and CC0 free sample downloads in browser',
      'Available individually (7€) or inside the 19€ 6-Pack Mega Bundle',
    ],
  },
  {
    filename: 'free-2d-explosion-vfx-spritesheet.html',
    kind: 'gamedev',
    title: 'Free 2D Explosion, Slash & Spell VFX Spritesheets (512x64 RGBA PNG)',
    description:
      'Preview 12 live 8-frame 2D VFX animations (fireballs, sword slashes, lightning, heal auras) and download free 512x64 transparent spritesheets.',
    h1: 'Free 2D Explosion, Sword Slash & Magic VFX Spritesheets',
    lead: 'Test 8-frame 512×64 transparent RGBA particle & spell animations live at any FPS and download CC0 spritesheets for Godot AnimatedSprite2D & Unity.',
    ctaHref: './vfxforge/index.html',
    ctaLabel: 'Preview & Export Free VFX Strips',
    proHref: 'https://payhip.com/b/Kmu0x',
    proLabel: 'Unlock All 30 VFX Strips (8€)',
    image: './vfxforge/vfx-showcase.png',
    bullets: [
      '30 × 8-frame 512x64 transparent PNG strips + 240 single 64x64 frames + 30 GIFs',
      'Covers Fireballs, Retro Pixel Booms, Sword Slashes, Lightning Bolts, Heal Auras & Water Splashes',
      'Includes free online Sprite Sheet Slicer & Animation Previewer tool',
      'Commercial license included — Save 69% inside the 19€ 6-Pack Mega Bundle',
    ],
  },
  {
    filename: 'free-seamless-game-music-loops-wav.html',
    kind: 'gamedev',
    title: 'Free Seamless Indie Game Music Loops (.WAV CC0 — Chiptune, Lo-Fi, RPG)',
    description:
      'Listen to seamless circular-wrapped Chiptune, Cozy Lo-Fi, RPG Dungeon & Sci-Fi Synth game loops live in browser and download free 44.1 kHz .WAV tracks.',
    h1: 'Free Seamless Game Music Loops (.WAV — Zero-Click Wrapping)',
    lead: 'Zero-click circular stereo 44.1 kHz game music loops that wrap effortlessly from bar 8 back to bar 1 without gaps or YouTube Content-ID claims.',
    ctaHref: './loopforge/index.html',
    ctaLabel: 'Play & Download Seamless Loops Free',
    proHref: 'https://payhip.com/b/Vn057',
    proLabel: 'Unlock All 20 Stereo Loops (9€)',
    image: './loopforge/tracklist-showcase.png',
    bullets: [
      '20 studio-clean 44.1 kHz 16-bit Stereo .WAV loops across Chiptune, Cozy Lo-Fi, RPG Dungeon & Sci-Fi',
      'Exact BPM & key metadata in TRACKLIST_BPM_KEY.txt + free browser Audio Loop Seam Tester',
      '100% Content-ID safe for YouTube trailers, Twitch streams & commercial indie releases',
      'Included inside the 19 EUR All-6-Packs Mega Bundle on Payhip & itch.io',
    ],
  },
  {
    filename: 'free-game-ui-hud-menu-kit.html',
    kind: 'gamedev',
    title: 'Free 9-Slice Game UI, HP/MP Bars & RPG Menu Kit (120 RGBA PNGs)',
    description:
      'Customize 9-slice dialogue panels, glowing HP/MP bars & game buttons across 4 themes live in browser and export free transparent CC0 PNGs.',
    h1: 'Free Game UI HUD & 9-Slice Menu Kit (Godot / Unity / RPG Maker)',
    lead: 'Drop cohesive 9-slice modals, inventory grids, HP/MP/XP bars, hotbars & vector HUD icons across Cyberpunk, Fantasy Gold, Cozy Pastel & Tactical themes.',
    ctaHref: './uiforge/index.html',
    ctaLabel: 'Customize & Export Free UI PNGs',
    proHref: 'https://payhip.com/b/ivjMY',
    proLabel: 'Get All 9 Packs (19€ Mega Bundle)',
    image: './uiforge/ui-showcase.png',
    bullets: [
      '120 transparent RGBA Game UI components across 4 themes (30 elements per theme)',
      'Clean 9-slice panels, modal dialogs, inventory slots, hotbars, toggles, sliders & 8 HUD icons',
      'Download Cyberpunk Slate theme components free (CC0) right inside the live customizer',
      'Commercial license ready — included in the 19 EUR 9-Pack Mega Bundle (Save 74%)',
    ],
  },
  {
    filename: 'free-16x16-dungeon-tileset-pixel-art.html',
    kind: 'gamedev',
    title: 'Free 16x16 & 32x32 Dungeon Pixel Tileset & Animated Traps (CC0 + Pro)',
    description:
      'Paint dungeon tilemaps live in your browser, test tile seams at 4x zoom & get 64 seamless 16x16/32x32 RPG tiles + animated torch, spikes & chest strips.',
    h1: 'DungeonForge 16×16 & 32×32 RPG Dungeon Tileset & Traps',
    lead: 'Seamless stone floors, mossy corridors, autotile brick walls, red carpets, lava, doors & animated 4-frame wall torch, floor spikes & treasure chest strips with atlas.json.',
    ctaHref: './tools/tileset-map-previewer.html',
    ctaLabel: 'Open Live Tileset Map Previewer',
    proHref: 'https://payhip.com/b/zM3XR',
    proLabel: 'Unlock DungeonForge Pro (3.99€)',
    image: './pixelforge/sprites-showcase.png',
    bullets: [
      '64 crisp nearest-neighbor 16x16 & 32x32 dungeon tiles + 3 animated 4-frame trap/prop strips',
      'Includes master tilesets + atlas.json coordinate map for Godot TileMap, Unity & RPG Maker',
      '100% No-AI handcrafted pixel palettes — 16 CC0 starter tiles + Pro Pack (3.99 EUR)',
      'Also included inside the All-9-Packs 19 EUR Mega Bundle (Save 74%)',
    ],
  },
  {
    filename: 'free-8bit-chiptune-boss-music-loops.html',
    kind: 'gamedev',
    title: 'Free Seamless 8-Bit Chiptune Boss & Town Music Loops (.WAV CC0)',
    description:
      'Test circular zero-click 8-bit chiptune loops live and unlock 15 seamless 44.1 kHz stereo .WAV Boss Battle, Town & Dungeon retro tracks.',
    h1: 'ChiptuneForge — 15 Seamless 8-Bit Boss, Town & Dungeon Loops (.WAV)',
    lead: 'Zero-click circular 44.1 kHz 16-bit Stereo .WAV chiptune soundtrack featuring Boss Battles (148-164 BPM), cozy Towns & Dungeon tracks — 100% Content-ID free.',
    ctaHref: './tools/audio-loop-tester.html',
    ctaLabel: 'Test Loop Seams Live in Browser',
    proHref: 'https://payhip.com/b/CzJW7',
    proLabel: 'Unlock 15 8-Bit Loops (3.99€)',
    image: './loopforge/tracklist-showcase.png',
    bullets: [
      '15 seamless circular-wrapped NES/GB chiptune .WAV loops across Boss, Town & Dungeon',
      'Includes exact BPM & key sheet (TRACKLIST_BPM_KEY.txt) + Commercial License',
      '3 CC0 starter loops free + all 15 commercial loops for 3.99 EUR (or -25% LAUNCH25)',
      'Zero YouTube Content-ID strikes on game trailers, live streams & commercial titles',
    ],
  },
  {
    filename: 'free-local-obs-stream-alerts-html.html',
    kind: 'gamedev',
    title: 'Free Local OBS Stream Alerts (.HTML + WebAudio Synth — Zero Cloud)',
    description:
      'Run lag-free local Follower, Subscriber, Raid & Donation OBS Browser Source alerts with built-in WebAudio chimes across 3 themes.',
    h1: 'StreamAlerts Pro — 12 Local HTML + WebAudio OBS Event Alerts',
    lead: 'Drop self-contained 640×220 HTML alerts straight into OBS Browser -> Local file with ?user=, ?amount= & ?demo=1 URL controls and built-in WebAudio SFX.',
    ctaHref: './tools/obs-alert-sound-generator.html',
    ctaLabel: 'Generate Custom Alert SFX Free',
    proHref: 'https://payhip.com/b/aIgWo',
    proLabel: 'Unlock 12 Local Alerts (4.99€)',
    image: './assets/shot-1-themes-grid.png',
    bullets: [
      '12 standalone HTML alerts (Follower, Sub, Raid, Donation) in Minimal Glass, Cyberpunk & Cozy',
      'Zero external servers, zero monthly fees & built-in WebAudio synthesized chimes',
      'Supports ?user=Name&amount=5&msg=Hello&demo=1 testing and instant OBS reload triggering',
      'Available standalone (4.99€) or bundled inside the 19 EUR 9-Pack Mega Bundle',
    ],
  },
  {
    filename: 'free-no-ai-indie-game-assets-cc0.html',
    kind: 'gamedev',
    title: 'Free No-AI CC0 Indie Game Assets Vault (SFX, RPG Tiles, Chiptune, VFX, UI)',
    description:
      'Browse 15 free zero-signup GameDev tools and download 100% No-AI CC0 WAV sound effects, 16x16 pixel art, 2D VFX & seamless 8-bit loops.',
    h1: '100% No-AI CC0 Indie Game Assets & 15 Free Dev Browser Tools',
    lead: 'Clean, deterministic human & procedural assets (no blurry AI artifacts, consistent palettes, exact 16x16/32x32 pixels & -1 dBFS normalized .WAV audio) ready for Godot & Unity.',
    ctaHref: './tools/index.html',
    ctaLabel: 'Browse All 15 Free Browser Tools',
    proHref: 'https://payhip.com/b/ivjMY',
    proLabel: 'Get All 9 Packs (550+ Assets — 19€)',
    image: './assets/og-banner.png',
    bullets: [
      'Instant CC0 free starters across SFX, 16x16 RPG tiles, 8-bit music, 2D VFX & UI panels',
      '15 zero-signup client-side tools (Tileset Previewer, Sprite Slicer, Palette Maker, Loop Tester)',
      'Every asset follows strict uniform resolution, alpha transparency & zero-click loop standards',
      'Commercial Mega Bundle includes all 9 packs (74€ value) for 19€ — Save 74%',
    ],
  },
  {
    filename: 'free-pixel-tileset-map-previewer-online.html',
    kind: 'gamedev',
    title: 'Free Online Pixel Tileset Map & Seam Previewer (16x16 / 32x32)',
    description:
      'Preview tileable pixel art textures & dungeon rooms right in your browser, zoom up to 4x nearest-neighbor and export tilemap PNG + JSON.',
    h1: 'Free Pixel Tileset Map & Seam Alignment Previewer (In-Browser)',
    lead: 'Paint an interactive 16×10 dungeon or overworld room with your custom PNG spritesheet or our built-in 16×16 palette, toggle gridlines to spot seams & export PNG/JSON.',
    ctaHref: './tools/tileset-map-previewer.html',
    ctaLabel: 'Launch Tileset Previewer Now',
    proHref: 'https://payhip.com/b/zM3XR',
    proLabel: 'Get 64 Dungeon Tiles (3.99€)',
    image: './pixelforge/sprites-showcase.png',
    bullets: [
      'Paint 16x16 or 32x32 dungeon & RPG tiles live with click-and-drag editing',
      'Toggle pixel grid overlay off to verify seamless brick, floor & lava texture joints',
      'Upload your own PNG tileset spritesheet from Aseprite, Piskel, Godot or PixelForge',
      'Export 1:1 clean pixel PNG map renders and tilemap JSON layers with zero sign-up',
    ],
  },
  {
    filename: 'free-godot-4-2d-shaders-gdshader.html',
    kind: 'gamedev',
    title: 'Free Godot 4 2D Shaders (.gdshader MIT — Hit-Flash, Outline, Dissolve, CRT)',
    description:
      'Copy-paste or download 6 production-ready Godot 4.3+ canvas_item shaders (Hit-Flash, Pixel Outline, Procedural Dissolve Burn, Water Ripple, Retro CRT, Aura Glow) MIT licensed.',
    h1: '6 Copy-Paste 2D Shaders for Godot 4 (.gdshader MIT Free)',
    lead: 'Test all 6 Godot 4.3+ shaders live in our HTML5 Canvas playground and drop clean, texture-free .gdshader code directly onto Sprite2D or ColorRect.',
    ctaHref: './tools/godot-shader-playground.html',
    ctaLabel: 'Open Godot 4 Shader Playground',
    proHref: 'https://payhip.com/b/Ua1PY',
    proLabel: 'Unlock GodotForge 4 RPG Code Kit (14€)',
    image: './uiforge/ui-showcase.png',
    bullets: [
      'Hit-Flash, 1-8px Pixel Outline, Hash-Noise Fire Dissolve, Water Ripple, Screen Retro CRT & Aura Glow',
      '100% copy-pasteable Godot 4.3+ .gdshader files under permissive MIT license',
      'Zero blurry AI bloat — pure deterministic shader uniforms with @hint_range sliders',
      'Pair with GodotForge 4 (14€) or All-10-Packs Mega Bundle (19€ — Save 78%)',
    ],
  },
  {
    filename: 'godot-4-inventory-dialogue-combat-template.html',
    kind: 'gamedev',
    title: 'Godot 4 2D RPG Systems Kit (Inventory, Dialogue, Hitbox Combat & Save JSON)',
    description:
      'Ship your Godot 4.3+ 2D RPG faster with typed GDScript 2.0 stackable InventorySystem, branching JSON DialogueManager, Hitbox2D/Hurtbox2D Combat & SaveManager.',
    h1: 'GodotForge 4 — Complete 2D RPG Systems & Shaders Kit (GDScript 2.0)',
    lead: 'Plug-and-play typed GDScript 2.0 modules cleanly decoupled via signals: stackable bags, typewriter branching dialogue, combat i-frames & versioned JSON save slots.',
    ctaHref: './tools/godot-shader-playground.html',
    ctaLabel: 'Preview 6 Included MIT Shaders Live',
    proHref: 'https://payhip.com/b/Ua1PY',
    proLabel: 'Get Full GodotForge 4 Code Kit (14€)',
    image: './pixelforge/sprites-showcase.png',
    bullets: [
      'InventorySystem: 20-slot stacking, swap, consume & JSON dictionary serialization',
      'DialogueManager: Branching choices loaded from readable JSON + typewriter text signals',
      'CombatComponents: Hitbox2D, Hurtbox2D, HealthComponent, invulnerability frames & knockback',
      'SaveManager + JuiceController + runnable Godot 4.3 project.godot (78% OFF in 19€ Bundle)',
    ],
  },
  {
    filename: 'godot-4-camera-shake-hitstop-script.html',
    kind: 'gamedev',
    title: 'Free Godot 4 Camera Shake, Hit-Stop & Flash Juice Script (GDScript 2.0)',
    description:
      'Add instant trauma-based Camera2D shake, crisp combat hit-stop freeze frames & sprite shader flash in Godot 4.3+ with JuiceController (MIT free).',
    h1: 'Free Godot 4 Trauma Camera Shake, Hit-Stop & Hit-Flash Script',
    lead: 'Drop JuiceController into any Godot 4 2D game to trigger exponential trauma Camera2D shake, non-blocking Engine.time_scale hit-stop & Tween sprite flash.',
    ctaHref: './tools/godot-shader-playground.html',
    ctaLabel: 'Test Flash Shader & Copy Code',
    proHref: 'https://payhip.com/b/ivjMY',
    proLabel: 'Grab All 10 Packs Mega Bundle (19€)',
    image: './vfxforge/vfx-showcase.png',
    bullets: [
      'Trauma-squared Camera2D offset & rotation shake with configurable decay speed',
      'Clean async hit_stop(duration, time_scale) using process_always timers',
      'Direct flash_sprite() Tween helper wired for hit_flash.gdshader',
      'Included free under MIT inside GodotForge 4 Free Starter + full RPG systems in Pro',
    ],
  },
  {
    filename: 'free-8bit-retro-game-sfx-generator-wav.html',
    kind: 'gamedev',
    title: 'Free 8-Bit Retro Game SFX Generator & .WAV Synthesizer (CC0 WebAudio)',
    description:
      'Generate custom 8-bit jump, laser, coin, explosion, hit, power-up, UI blip & boss alarm SFX right in your browser and export CC0 44.1kHz .WAV or 5-variation ZIP packs.',
    h1: 'RetroSFX Forge — Free 8-Bit Game SFX Generator (.WAV CC0)',
    lead: 'Design crisp retro sound effects for Godot, Unity & GameMaker with live waveform synthesis, ±15% mutation, 44.1kHz 16-bit PCM .WAV export & 5-variation ZIP packs.',
    ctaHref: './tools/retro-sfx-generator.html',
    ctaLabel: 'Open RetroSFX Forge Synth',
    proHref: 'https://payhip.com/b/ivjMY',
    proLabel: 'Unlock All 10 Packs Mega Bundle (19€)',
    image: './gameforge/ui-showcase.png',
    bullets: [
      '8 instant presets: Jump, Laser/Shoot, Pickup/Coin, Explosion, Hit/Hurt, Power-Up, UI Blip & Boss Alarm',
      'Square, Sawtooth, Triangle & Noise oscillators with pitch slide, arpeggio, vibrato & bitcrush crunch',
      'One-click ±15% Mutate, 6-slot sound history & 5-Variation CC0 .ZIP exporter',
      'Pair with GameForge Kit (100 WAV SFX + 60 UI PNGs) or All-10-Packs Mega Bundle (-78%)',
    ],
  },
];

function renderSeoPage(page) {
  const canonical = `${STUDIO_CONFIG.links.liveSiteUrl}${page.filename}`;
  const isGamedev = page.kind === 'gamedev';
  const primaryHref = page.ctaHref || `./index.html?widget=${page.widgetId}&theme=${page.themeId}#studio`;
  const proHref = page.proHref || STUDIO_CONFIG.links.payhipPro;
  const proLabel = page.proLabel || 'Unlock All 6 Pro Themes (19€)';
  const pill = isGamedev ? 'Indie Game Assets • CC0 Samples + Commercial' : 'StreamCraft OBS Guide • Zero Cloud Lag';
  const whyTitle = isGamedev ? 'What Is Included & Why Indie Devs Use It' : 'Why Streamers Use StreamCraft Local HTML Widgets';
  const howHtml = isGamedev
    ? `<h2>Quick Integration in Godot, Unity &amp; GameMaker</h2>
        <p>1. Open the <a href="${primaryHref}" style="color: var(--accent);">Live Interactive Previewer</a> above to audition or export free MIT / CC0 starter files directly.</p>
        <p>2. Unlock GodotForge 4 Code + all 550+ assets across all 10 packs (saving 78%) via the <a href="https://payhip.com/b/ivjMY" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">Payhip 10-Pack Mega Bundle (19€)</a> or <a href="https://itch.io/s/232880/streamcraft-studio-launch-sale-25-off-all-packs" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">itch.io Launch Sale</a>.</p>
        <p>3. Use our <a href="./tools/index.html" style="color: var(--accent);">17 Free Browser Dev Tools</a> (RetroSFX Forge, Godot 4 Shader Playground, Tileset Previewer, Sprite Slicer, Palette Maker, Audio Loop Tester) anytime with zero sign-up.</p>`
    : `<h2>How to Add to OBS Studio in 30 Seconds</h2>
        <p>1. Open the <a href="./index.html?widget=${page.widgetId}&theme=${page.themeId}#studio" style="color: var(--accent);">Live Customizer</a> and edit your text, timer, or handles.</p>
        <p>2. Click Download (.html) for free Minimal Glass, or grab all 6 themes via <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">Payhip</a> or <a href="${STUDIO_CONFIG.links.itchPro}" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">itch.io</a>.</p>
        <p>3. In OBS Studio, click <strong>+ → Browser → Local file</strong> and pick your saved <code>.html</code> file.</p>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title)} | StreamCraft Studio</title>
  <meta name="description" content="${escapeHtml(page.description)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(page.title)}" />
  <meta property="og:description" content="${escapeHtml(page.description)}" />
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
        <a href="./tools/index.html" class="btn btn-ghost btn-sm">14 Free Tools</a>
        <a href="${primaryHref}" class="btn btn-secondary btn-sm">Open Previewer</a>
        <a href="${proHref}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${escapeHtml(proLabel)}</a>
      </div>
    </div>
  </header>

  <main>
    <section class="seo-hero">
      <div class="container">
        <div class="hero-pill">${pill}</div>
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="hero-sub">${escapeHtml(page.lead)}</p>
        <div class="hero-cta">
          <a href="${primaryHref}" class="btn btn-primary btn-lg">${escapeHtml(page.ctaLabel)}</a>
          <a href="${proHref}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">${escapeHtml(proLabel)}</a>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="seo-box">
        <img src="${page.image}" alt="${escapeHtml(page.h1)}" class="seo-showcase-img" loading="lazy" />
        <h2>${whyTitle}</h2>
        <ul>
          ${page.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n          ')}
        </ul>
        ${howHtml}
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 StreamCraft Studio — <a href="./niches/index.html">Browse Niche Setups</a></span>
      <a href="./index.html">Back to Main Studio ↑</a>
    </div>
  </footer>
</body>
</html>`;
}

function renderNichePage(niche, relatedNiches) {
  const theme = getThemeById(niche.recommendedTheme);
  const widget = getWidgetById(niche.recommendedWidget);
  const canonical = `${STUDIO_CONFIG.links.liveSiteUrl}niches/${niche.slug}.html`;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (niche.faqs || []).map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: niche.title,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Windows, macOS, Linux (OBS Studio / Streamlabs)',
    offers: [
      { '@type': 'Offer', price: '0', priceCurrency: 'EUR', name: 'Minimal Glass Free Starter' },
      { '@type': 'Offer', price: '19', priceCurrency: 'EUR', name: 'Pro All-Access Suite (48 Files)', url: STUDIO_CONFIG.links.payhipPro },
    ],
  };

  const schemaSafe = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
  const heroImg = widget.id === 'scene-screen' ? '../assets/shot-1-themes-grid.png' : '../assets/shot-2-widgets-showcase.png';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(niche.title)} | StreamCraft Studio</title>
  <meta name="description" content="${escapeHtml(niche.metaDescription)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(niche.title)}" />
  <meta property="og:description" content="${escapeHtml(niche.metaDescription)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${STUDIO_CONFIG.links.liveSiteUrl}assets/og-banner.png" />
  <script type="application/ld+json">${schemaSafe(appSchema)}<\/script>
  <script type="application/ld+json">${schemaSafe(faqSchema)}<\/script>
  <link rel="stylesheet" href="../styles.css" />
  <style>
    .spec-table { width: 100%; border-collapse: collapse; margin: 14px 0 22px; }
    .spec-table td { padding: 10px 12px; border-bottom: 1px solid rgba(148,163,184,0.16); font-size: 14.5px; }
    .spec-table td:first-child { color: var(--muted); width: 42%; font-weight: 600; }
    .related-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
    .rel-card {
      padding: 14px; border-radius: 12px; background: rgba(255,255,255,0.04);
      border: 1px solid var(--border); text-decoration: none; color: var(--text); font-size: 13.5px; font-weight: 700;
    }
    .rel-card:hover { border-color: var(--accent); }
    @media (max-width: 780px) { .related-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../index.html" class="brand">
        <span class="brand-mark">SC</span>
        <span class="brand-text">StreamCraft <small>Niches</small></span>
      </a>
      <nav class="nav-links">
        <a href="../index.html#studio">Widget Studio</a>
        <a href="../tools/index.html">Free Tools</a>
        <a href="./index.html">All Niches</a>
      </nav>
      <div class="topbar-actions">
        <a href="../index.html${escapeHtml(niche.presetQuery)}" class="btn btn-secondary btn-sm">Launch Preset</a>
        <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Get Pro — 19€</a>
      </div>
    </div>
  </header>

  <main>
    <section class="seo-hero">
      <div class="container">
        <div class="hero-pill">${escapeHtml(niche.category)} • Recommended: ${escapeHtml(theme.name)}</div>
        <h1>${escapeHtml(niche.h1)}</h1>
        <p class="hero-sub">${escapeHtml(niche.metaDescription)}</p>
        <div class="hero-cta">
          <a href="../index.html${escapeHtml(niche.presetQuery)}" class="btn btn-primary btn-lg">Open ${escapeHtml(widget.nameEn)} Preset Live</a>
          <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">Unlock 48 Pro Files (19€)</a>
          <a href="${STUDIO_CONFIG.links.itchPro}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-lg">itch.io ($19)</a>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="seo-box">
        <img src="${heroImg}" alt="${escapeHtml(niche.h1)}" class="seo-showcase-img" loading="lazy" />

        <h2>Recommended OBS Studio Settings</h2>
        <table class="spec-table">
          <tr><td>Canvas / Output Resolution</td><td><strong>${escapeHtml(niche.obsSpec.resolution)}</strong></td></tr>
          <tr><td>Target Frame Rate</td><td><strong>${escapeHtml(niche.obsSpec.fps)}</strong></td></tr>
          <tr><td>Recommended Bitrate</td><td><strong>${escapeHtml(niche.obsSpec.bitrate)}</strong></td></tr>
          <tr><td>OBS Browser Source Size</td><td><strong>${escapeHtml(niche.obsSpec.sourceSize)}</strong></td></tr>
          <tr><td>Matched StreamCraft Theme</td><td><strong>${escapeHtml(theme.name)}</strong> (${theme.tier === 'free' ? 'Free Starter' : 'Included in Pro Suite'})</td></tr>
        </table>

        <h2>Pro Setup Tips for This Niche</h2>
        <ul>
          ${(niche.tips || []).map((tip) => `<li>${escapeHtml(tip)}</li>`).join('\n          ')}
        </ul>

        <h2>Frequently Asked Questions</h2>
        <div style="display:grid; gap:10px; margin: 12px 0 22px;">
          ${(niche.faqs || [])
            .map(
              (f) =>
                `<details class="faq-item" open><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`
            )
            .join('\n          ')}
        </div>

        <h2>More Free Creator Utilities</h2>
        <p>Pair your overlays with our <a href="../tools/twitch-panel-generator.html" style="color:var(--accent);">Free Twitch Panel Maker</a>, <a href="../tools/obs-alert-sound-generator.html" style="color:var(--accent);">Alert Sound .WAV Synth</a>, and <a href="../tools/stream-calculators.html" style="color:var(--accent);">OBS Bitrate &amp; Earnings Calculators</a>.</p>

        <h2 style="margin-top:26px;">Related Niche OBS Setups</h2>
        <div class="related-grid">
          ${relatedNiches
            .map((r) => `<a class="rel-card" href="./${r.slug}.html">${escapeHtml(r.h1)} →</a>`)
            .join('\n          ')}
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 StreamCraft Studio — <a href="./index.html">Browse All Niche Setups</a></span>
      <a href="../index.html">Open Main Widget Studio ↑</a>
    </div>
  </footer>
</body>
</html>`;
}

function renderNichesDirectory(niches) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OBS Overlay &amp; Widget Setups by Game &amp; Niche (${niches.length}+ Guides) | StreamCraft Studio</title>
  <meta name="description" content="Find exact OBS bitrate settings, recommended HTML widgets, and zero-lag themes for Valorant, Minecraft, Elden Ring, Study With Me, VTubers, Kick &amp; more." />
  <link rel="canonical" href="${STUDIO_CONFIG.links.liveSiteUrl}niches/index.html" />
  <meta property="og:image" content="${STUDIO_CONFIG.links.liveSiteUrl}assets/og-banner.png" />
  <link rel="stylesheet" href="../styles.css" />
  <style>
    .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 24px 0; }
    .search-box {
      width: min(460px, 100%); margin: 0 auto 18px; display: block;
      padding: 12px 16px; border-radius: 12px; border: 1px solid var(--border);
      background: rgba(5, 8, 16, 0.85); color: var(--text); font-size: 15px;
    }
    .niche-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 56px; }
    .niche-card {
      padding: 20px; border-radius: 14px; background: var(--panel); border: 1px solid var(--border);
      display: flex; flex-direction: column; gap: 8px;
    }
    .niche-card h2 { font-size: 17px; line-height: 1.3; }
    .niche-card p { font-size: 13.5px; color: var(--muted); flex: 1; }
    @media (max-width: 940px) { .niche-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 620px) { .niche-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../index.html" class="brand">
        <span class="brand-mark">SC</span>
        <span class="brand-text">StreamCraft <small>Niches</small></span>
      </a>
      <nav class="nav-links">
        <a href="../index.html#studio">Widget Studio</a>
        <a href="../tools/index.html">8 Free Tools</a>
        <a href="../es/overlays-obs-gratis.html">ES</a>
        <a href="../pt/overlays-obs-gratis.html">PT</a>
        <a href="../fr/overlays-obs-gratuits.html">FR</a>
        <a href="../de/kostenlose-obs-overlays.html">DE</a>
      </nav>
      <div class="topbar-actions">
        <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Get Pro — 19€</a>
      </div>
    </div>
  </header>

  <main class="container" style="padding-top:46px;">
    <div class="section-head">
      <div class="hero-pill">${niches.length} Curated OBS Setups • Updated Automatically</div>
      <h1>OBS Overlays &amp; Settings by Game &amp; Niche</h1>
      <p>Every guide includes tested OBS bitrate specs, zero-lag HTML widget presets, and 1-click launch into our Live Browser Studio.</p>
    </div>

    <input id="niche-search" class="search-box" type="search" placeholder="Search game or niche (e.g. Valorant, Cozy, VTuber, Pomodoro, Kick)..." />
    <div class="filter-bar" id="cat-filters">
      <button type="button" class="chip-btn active" data-cat="All">All (${niches.length})</button>
      <button type="button" class="chip-btn" data-cat="Gaming">Gaming</button>
      <button type="button" class="chip-btn" data-cat="Creator">Creator</button>
      <button type="button" class="chip-btn" data-cat="Aesthetic">Aesthetic</button>
      <button type="button" class="chip-btn" data-cat="Study & Focus">Study &amp; Focus</button>
      <button type="button" class="chip-btn" data-cat="Platform">Platform</button>
    </div>

    <div class="niche-grid" id="niche-grid">
      ${niches
        .map(
          (n) => `
      <article class="niche-card" data-cat="${escapeHtml(n.category)}" data-search="${escapeHtml((n.title + ' ' + n.h1 + ' ' + n.metaDescription + ' ' + n.category).toLowerCase())}">
        <span class="tier-badge">${escapeHtml(n.category)}</span>
        <h2>${escapeHtml(n.h1)}</h2>
        <p>${escapeHtml(n.metaDescription)}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
          <a href="./${n.slug}.html" class="btn btn-secondary btn-sm">View Guide</a>
          <a href="../index.html${escapeHtml(n.presetQuery)}" class="btn btn-primary btn-sm">Try Live</a>
        </div>
      </article>`
        )
        .join('')}
    </div>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 StreamCraft Studio — <a href="../tools/index.html">Free Creator Tools Hub</a></span>
      <a href="../index.html">Back to Main Studio ↑</a>
    </div>
  </footer>

  <script>
    (function initDirectoryFilter() {
      let activeCat = 'All';
      const searchInput = document.getElementById('niche-search');
      const cards = Array.from(document.querySelectorAll('#niche-grid .niche-card'));

      function applyFilter() {
        const q = (searchInput.value || '').trim().toLowerCase();
        cards.forEach(function (card) {
          const catOk = activeCat === 'All' || card.dataset.cat === activeCat;
          const qOk = !q || card.dataset.search.includes(q);
          card.style.display = (catOk && qOk) ? 'flex' : 'none';
        });
      }

      document.querySelectorAll('#cat-filters .chip-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('#cat-filters .chip-btn').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeCat = btn.dataset.cat;
          applyFilter();
        });
      });

      searchInput.addEventListener('input', applyFilter);
    })();
  <\/script>
</body>
</html>`;
}

function renderMultilingualHub(langCfg) {
  return `<!DOCTYPE html>
<html lang="${langCfg.lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(langCfg.title)} | StreamCraft Studio</title>
  <meta name="description" content="${escapeHtml(langCfg.description)}" />
  <link rel="canonical" href="${STUDIO_CONFIG.links.liveSiteUrl}${langCfg.relPath}" />
  <meta property="og:title" content="${escapeHtml(langCfg.title)}" />
  <meta property="og:description" content="${escapeHtml(langCfg.description)}" />
  <meta property="og:image" content="${STUDIO_CONFIG.links.liveSiteUrl}assets/og-banner.png" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../index.html" class="brand">
        <span class="brand-mark">SC</span>
        <span class="brand-text">StreamCraft <small>Studio</small></span>
      </a>
      <nav class="nav-links">
        <a href="../index.html${langCfg.studioQuery}">${escapeHtml(langCfg.navStudio)}</a>
        <a href="../tools/index.html">${escapeHtml(langCfg.navTools)}</a>
        <a href="../niches/index.html">${escapeHtml(langCfg.navNiches)}</a>
      </nav>
      <div class="topbar-actions">
        <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${escapeHtml(langCfg.ctaPro)}</a>
      </div>
    </div>
  </header>

  <main>
    <section class="seo-hero">
      <div class="container">
        <div class="hero-pill">${escapeHtml(langCfg.badge)}</div>
        <h1>${escapeHtml(langCfg.h1)}</h1>
        <p class="hero-sub">${escapeHtml(langCfg.lead)}</p>
        <div class="hero-cta">
          <a href="../index.html${langCfg.studioQuery}" class="btn btn-primary btn-lg">${escapeHtml(langCfg.ctaStudio)}</a>
          <a href="${STUDIO_CONFIG.links.payhipPro}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">${escapeHtml(langCfg.ctaPro)}</a>
          <a href="${STUDIO_CONFIG.links.itchPro}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-lg">itch.io ($19)</a>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="seo-box">
        <img src="../assets/shot-1-themes-grid.png" alt="${escapeHtml(langCfg.h1)}" class="seo-showcase-img" loading="lazy" />
        <h2>${escapeHtml(langCfg.sec1Title)}</h2>
        <ul>
          ${langCfg.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n          ')}
        </ul>
        <h2>${escapeHtml(langCfg.sec2Title)}</h2>
        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:12px;">
          <a href="../tools/twitch-panel-generator.html" class="btn btn-secondary btn-sm">${escapeHtml(langCfg.toolPanel)}</a>
          <a href="../tools/obs-alert-sound-generator.html" class="btn btn-secondary btn-sm">${escapeHtml(langCfg.toolSound)}</a>
          <a href="../tools/stream-calculators.html" class="btn btn-secondary btn-sm">${escapeHtml(langCfg.toolCalc)}</a>
          <a href="../niches/index.html" class="btn btn-secondary btn-sm">${escapeHtml(langCfg.navNiches)}</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 StreamCraft Studio</span>
      <a href="../index.html${langCfg.studioQuery}">${escapeHtml(langCfg.ctaStudio)} ↑</a>
    </div>
  </footer>
</body>
</html>`;
}

function buildSitemapXml(niches) {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  const urls = [
    base,
    `${base}tools/index.html`,
    `${base}tools/twitch-panel-generator.html`,
    `${base}tools/obs-alert-sound-generator.html`,
    `${base}tools/stream-calculators.html`,
    `${base}tools/stream-schedule-maker.html`,
    `${base}tools/stream-deck-icon-maker.html`,
    `${base}tools/youtube-thumbnail-frame-maker.html`,
    `${base}tools/discord-server-banner-maker.html`,
    `${base}tools/twitch-command-generator.html`,
    `${base}tools/youtube-title-tag-generator.html`,
    `${base}tools/twitch-emote-resizer.html`,
    `${base}tools/spritesheet-slicer-previewer.html`,
    `${base}tools/color-palette-generator.html`,
    `${base}tools/audio-loop-tester.html`,
    `${base}tools/tileset-map-previewer.html`,
    `${base}tools/godot-shader-playground.html`,
    `${base}tools/retro-sfx-generator.html`,
    `${base}gameforge/index.html`,
    `${base}pixelforge/index.html`,
    `${base}loopforge/index.html`,
    `${base}vfxforge/index.html`,
    `${base}uiforge/index.html`,
    `${base}es/overlays-obs-gratis.html`,
    `${base}pt/overlays-obs-gratis.html`,
    `${base}fr/overlays-obs-gratuits.html`,
    `${base}de/kostenlose-obs-overlays.html`,
    `${base}niches/index.html`,
    ...SEO_PAGES.map((p) => `${base}${p.filename}`),
    ...niches.map((n) => `${base}niches/${n.slug}.html`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeXml(u)}</loc><changefreq>weekly</changefreq></url>`).join('\n')}
</urlset>
`;
}

function buildRssFeedXml(niches) {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  const now = new Date().toUTCString();
  const items = [
    {
      title: 'RetroSFX Forge — Free 8-Bit Game SFX Synth & .WAV Generator (CC0)',
      link: `${base}tools/retro-sfx-generator.html`,
      desc: 'Synthesize 8-bit jump, laser, coin, explosion, hit, power-up, UI blip & boss alarm SFX live and export CC0 44.1kHz .WAV or 5-variation ZIP packs.',
    },
    {
      title: 'Free Godot 4 2D Shader Playground (.gdshader MIT Generator)',
      link: `${base}tools/godot-shader-playground.html`,
      desc: 'Test Hit-Flash, Pixel Outline, Dissolve, Water Ripple, Retro CRT & Aura Glow live and copy Godot 4 .gdshader code free.',
    },
    {
      title: 'GodotForge 4 — Complete 2D RPG Systems Kit (Inventory, Dialogue, Combat, Save)',
      link: `${base}godot-4-inventory-dialogue-combat-template.html`,
      desc: 'Modular GDScript 2.0 InventorySystem, DialogueManager, Hitbox/Hurtbox Combat, SaveManager & 6 Shaders.',
    },
    {
      title: 'Free Pixel Tileset Map & Seam Previewer (16x16 / 32x32)',
      link: `${base}tools/tileset-map-previewer.html`,
      desc: 'Paint 16x10 dungeon rooms live, test seamless edges at 4x zoom, and export PNG + JSON.',
    },
    {
      title: 'DungeonForge — 64 Seamless 16x16 Dungeon Tiles & Animated Traps',
      link: `${base}free-16x16-dungeon-tileset-pixel-art.html`,
      desc: 'No-AI dungeon walls, cobble floors, chests, spikes, torches & atlas.json for Godot & Unity.',
    },
    {
      title: 'UIForge Modern Indie HUD & Menu Kit — 120 Game UI PNGs Across 4 Themes',
      link: `${base}uiforge/index.html`,
      desc: 'Customize 9-slice panels, HP/MP bars & buttons live and export transparent UI PNGs.',
    },
    {
      title: 'VFXForge 2D Pack — 30 Animated 8-Frame Particle & Spell Spritesheets',
      link: `${base}vfxforge/index.html`,
      desc: 'Test 12 live 8-frame VFX animations in browser and grab 30 transparent 512x64 strips.',
    },
    {
      title: 'Free Pixel Art & Game Color Palette Generator (.GPL / .HEX / CSS)',
      link: `${base}tools/color-palette-generator.html`,
      desc: 'Generate hue-shifted game palettes and export Aseprite/GIMP .GPL files instantly.',
    },
    {
      title: 'Free Seamless Game Audio Loop Seam & BPM Tester',
      link: `${base}tools/audio-loop-tester.html`,
      desc: 'Jump straight to the last 2 seconds of any audio file to catch loop clicks.',
    },
    {
      title: 'PixelForge RPG Pack — 80 Pixel Icons + 48 Seamless Dungeon/Forest Tiles',
      link: `${base}pixelforge/index.html`,
      desc: 'Inspect 16x16 & 32x32 RPG pixel art sprites in browser and grab 128 commercial assets.',
    },
    {
      title: 'LoopForge Indie Music Pack — 20 Seamless Stereo .WAV Game Loops',
      link: `${base}loopforge/index.html`,
      desc: 'Play Chiptune, Cozy Lo-Fi, RPG Dungeon & Sci-Fi Synth seamless loops live in browser.',
    },
    {
      title: 'Free Twitch Emote & Sub Badge Resizer (112/56/28px PNG)',
      link: `${base}tools/twitch-emote-resizer.html`,
      desc: 'Resize any artwork or pixel art into exact Twitch/Discord emote & badge sizes free.',
    },
    {
      title: 'Free Sprite Sheet Slicer, Animator & JSON Exporter (Godot/Unity)',
      link: `${base}tools/spritesheet-slicer-previewer.html`,
      desc: 'Preview sprite sheet animations live at any FPS and export atlas.json frame maps.',
    },
    {
      title: 'GameForge Kit — 100 Game SFX (.WAV) + 60 UI Sprites (.PNG)',
      link: `${base}gameforge/index.html`,
      desc: 'Audition 18 live browser-synthesized SFX samples and grab 160 royalty-free Godot/Unity assets.',
    },
    {
      title: 'Free Twitch & Nightbot Chat Command Pack Generator',
      link: `${base}tools/twitch-command-generator.html`,
      desc: 'Generate 10 ready-to-paste !addcom and StreamElements commands in 1 click.',
    },
    {
      title: 'Free YouTube & Twitch Title, 00:00 Chapters & SEO Tag Builder',
      link: `${base}tools/youtube-title-tag-generator.html`,
      desc: 'Build high-CTR stream/video titles, compliant chapters & 15 SEO tags instantly.',
    },
    {
      title: 'Free Weekly Stream Schedule Card Maker (1920x1080 & 1080x1080 PNG)',
      link: `${base}tools/stream-schedule-maker.html`,
      desc: 'Create crisp weekly Mon-Sun stream schedule graphics for Twitch, Kick, Discord & X.',
    },
    {
      title: 'Free Stream Deck & OBS Hotkey Icon Maker (144x144 PNG + ZIP)',
      link: `${base}tools/stream-deck-icon-maker.html`,
      desc: 'Generate matching 144x144 Stream Deck keys and download a 10-icon ZIP pack free.',
    },
    {
      title: 'Free Offline Channel Banner & YouTube Thumbnail Frame Maker',
      link: `${base}tools/youtube-thumbnail-frame-maker.html`,
      desc: 'Build 1920x1080 Twitch/Kick offline screens and branded 1280x720 thumbnail frames.',
    },
    {
      title: 'Free Discord Server Banner & Welcome Card Maker (960x540 PNG)',
      link: `${base}tools/discord-server-banner-maker.html`,
      desc: 'Create matching 960x540 Discord welcome and invite banners in seconds.',
    },
    {
      title: 'Free Twitch & Kick Panel Banner Maker (640x200 PNG)',
      link: `${base}tools/twitch-panel-generator.html`,
      desc: 'Create crisp matching profile panels in 6 themes and download PNGs or a 6-panel ZIP.',
    },
    {
      title: 'Free OBS Alert Sound Synthesizer (.WAV)',
      link: `${base}tools/obs-alert-sound-generator.html`,
      desc: 'Synthesize royalty-free follower, sub, donation, raid & 8-bit .WAV alerts in your browser.',
    },
    {
      title: '4-in-1 OBS Bitrate, Earnings & Subathon Calculators',
      link: `${base}tools/stream-calculators.html`,
      desc: 'Calculate NVENC/x264 bitrate, Twitch vs Kick vs YouTube payouts, Subathon runtime & sponsor rates.',
    },
    ...niches.slice(-10).reverse().map((n) => ({
      title: n.title,
      link: `${base}niches/${n.slug}.html`,
      desc: n.metaDescription,
    })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>StreamCraft Studio — Free OBS Widgets &amp; Streamer Guides</title>
    <link>${escapeXml(base)}</link>
    <description>Zero-lag local HTML OBS widgets, 10 free creator tools, GameForge Kit, and niche OBS setup guides.</description>
    <lastBuildDate>${escapeXml(now)}</lastBuildDate>
${items
  .map(
    (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid>${escapeXml(it.link)}</guid>
      <description>${escapeXml(it.desc)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
}

function buildLlmsTxt(niches) {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  return `# StreamCraft Studio
> Zero-lag, 100% local HTML Browser Source widgets & 17 free browser tools for OBS Studio, Streamlabs, Twitch, YouTube, Kick & Godot 4 Game Developers.

## Core Resources
- [Live OBS Widget Studio (Free Minimal Glass + 6 Themes Preview)](${base}): Customize and download 7 widget types locally without cloud lag.
- [All-10-Packs Commercial Mega Bundle (Godot 4 Code + 550+ Assets — 19 EUR / Save 78%)](${STUDIO_CONFIG.links.megaBundlePayhip}): GodotForge 4 + StreamCraft Pro + GameForge + PixelForge + LoopForge + VFXForge + UIForge + DungeonForge + ChiptuneForge + StreamAlerts Pro.
- [GodotForge 4 — 2D RPG Systems & 6 Shaders Kit (14 EUR / MIT Shaders Free)](${STUDIO_CONFIG.links.godotforgePayhip}): Inventory, Dialogue, Combat Hitbox/Hurtbox, Camera Shake & SaveManager in GDScript 2.0.
- [Pro All-Access OBS Suite on Payhip (19 EUR)](${STUDIO_CONFIG.links.payhipPro}): 42 OBS HTML widgets across 6 themes + 6 StreamElements Custom Chat CSS files + Commercial License.
- [itch.io Sale & Bundle (19 EUR + 25% Off)](${STUDIO_CONFIG.links.itchMegaBundleSale})

## 17 Free Browser Tools
- [Free Creator & GameDev Tools Hub](${base}tools/index.html)
- [RetroSFX Forge — Free 8-Bit Game SFX Synth & .WAV Generator (CC0)](${base}tools/retro-sfx-generator.html)
- [Godot 4 2D Shader Playground (.gdshader MIT Generator)](${base}tools/godot-shader-playground.html)
- [Twitch & Kick Panel PNG Maker](${base}tools/twitch-panel-generator.html)
- [OBS Alert Sound .WAV Synthesizer](${base}tools/obs-alert-sound-generator.html)
- [OBS Bitrate, Earnings & Subathon Calculators](${base}tools/stream-calculators.html)
- [Weekly Stream Schedule Card Maker](${base}tools/stream-schedule-maker.html)
- [Stream Deck & OBS Key Icon Maker](${base}tools/stream-deck-icon-maker.html)
- [Offline Banner & YouTube Thumbnail Frame Maker](${base}tools/youtube-thumbnail-frame-maker.html)
- [Discord Server Banner Maker](${base}tools/discord-server-banner-maker.html)
- [Twitch & Nightbot Chat Command Generator](${base}tools/twitch-command-generator.html)
- [YouTube Title, Chapters & SEO Tag Builder](${base}tools/youtube-title-tag-generator.html)
- [Twitch Emote & Sub Badge Resizer](${base}tools/twitch-emote-resizer.html)
- [Sprite Sheet Slicer & Animation Previewer](${base}tools/spritesheet-slicer-previewer.html)
- [Pixel Art & Game Color Palette Generator](${base}tools/color-palette-generator.html)
- [Seamless Audio Loop Seam & BPM Tester](${base}tools/audio-loop-tester.html)
- [Pixel Tileset Map & Seam Previewer](${base}tools/tileset-map-previewer.html)

## 10 Indie Dev & Streamer Asset Lines (MIT / CC0 Free + Commercial)
- [GodotForge 4 — 2D RPG Systems & 6 Shaders (GDScript 2.0)](${base}godot-4-inventory-dialogue-combat-template.html): 6 copy-pasteable .gdshader effects (MIT) + Inventory, Dialogue, Combat & Save scripts.
- [GameForge Kit Interactive HTML5 SFX & UI Showcase](${base}gameforge/index.html): 100 44.1kHz .WAV SFX + 60 transparent Game UI PNGs across 3 themes.
- [PixelForge RPG Pack Interactive Inspector](${base}pixelforge/index.html): 80 Pixel RPG Icons + 48 Seamless Dungeon/Forest Tiles (16x16 & 32x32).
- [LoopForge Indie Music Pack Seamless Player](${base}loopforge/index.html): 20 seamless 44.1kHz stereo .WAV loops across Chiptune, Lo-Fi, RPG & Sci-Fi.
- [VFXForge 2D Animated Spritesheet Player](${base}vfxforge/index.html): 30 8-frame 512x64 transparent particle & spell effects + atlas.json.
- [UIForge Modern Indie HUD & Menu Kit](${base}uiforge/index.html): 120 transparent 9-slice UI PNGs across 4 themes + atlas.json.
- [DungeonForge 16x16 Dungeon Tileset & Traps](${base}free-16x16-dungeon-tileset-pixel-art.html): 64 seamless tiles + animated torch, spikes & chest strips.
- [ChiptuneForge 15 Seamless 8-Bit Music Loops](${base}free-8bit-chiptune-boss-music-loops.html): 15 circular Boss, Town & Dungeon .WAV tracks.
- [StreamAlerts Pro — 12 Local OBS Alerts](${base}free-local-obs-stream-alerts-html.html): 12 local HTML + WebAudio Follow/Sub/Raid/Tip alerts.

## Multilingual Hubs (5 Languages)
- [Español: Overlays OBS Gratis y Widgets](${base}es/overlays-obs-gratis.html)
- [Português: Overlays OBS Grátis e Widgets](${base}pt/overlays-obs-gratis.html)
- [Français: Overlays OBS Gratuits et Widgets](${base}fr/overlays-obs-gratuits.html)
- [Deutsch: Kostenlose OBS Overlays & Widgets](${base}de/kostenlose-obs-overlays.html)

## Niche OBS Setup Guides (${niches.length})
- [Niche Setups Directory](${base}niches/index.html)
${niches.map((n) => `- [${n.h1}](${base}niches/${n.slug}.html): ${n.metaDescription}`).join('\n')}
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
  const niches = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'niches.json'), 'utf8'));

  console.log('1/5 Building GitHub Pages site, tools, niches, multilingual hubs & SEO in docs/ + root...');
  cleanDocsKeepingAssets();
  fs.copyFileSync(path.join(SITE_DIR, 'index.html'), path.join(DOCS_DIR, 'index.html'));
  fs.copyFileSync(path.join(SITE_DIR, 'styles.css'), path.join(DOCS_DIR, 'styles.css'));
  fs.copyFileSync(path.join(SITE_DIR, 'BingSiteAuth.xml'), path.join(DOCS_DIR, 'BingSiteAuth.xml'));
  fs.copyFileSync(path.join(SITE_DIR, 'googleabbc17fff21951fb.html'), path.join(DOCS_DIR, 'googleabbc17fff21951fb.html'));
  copyRecursive(SRC_DIR, path.join(DOCS_DIR, 'src'));
  copyRecursive(path.join(SITE_DIR, 'tools'), path.join(DOCS_DIR, 'tools'));
  copyRecursive(path.join(SITE_DIR, 'gameforge'), path.join(DOCS_DIR, 'gameforge'));
  copyRecursive(path.join(SITE_DIR, 'pixelforge'), path.join(DOCS_DIR, 'pixelforge'));
  copyRecursive(path.join(SITE_DIR, 'loopforge'), path.join(DOCS_DIR, 'loopforge'));
  copyRecursive(path.join(SITE_DIR, 'vfxforge'), path.join(DOCS_DIR, 'vfxforge'));
  copyRecursive(path.join(SITE_DIR, 'uiforge'), path.join(DOCS_DIR, 'uiforge'));
  fs.writeFileSync(path.join(DOCS_DIR, '.nojekyll'), '');

  for (const page of SEO_PAGES) {
    fs.writeFileSync(path.join(DOCS_DIR, page.filename), renderSeoPage(page), 'utf8');
  }

  // Niche directory & pages
  const nichesDir = path.join(DOCS_DIR, 'niches');
  fs.mkdirSync(nichesDir, { recursive: true });
  fs.writeFileSync(path.join(nichesDir, 'index.html'), renderNichesDirectory(niches), 'utf8');
  niches.forEach((niche, idx) => {
    const related = niches.filter((_, i) => i !== idx).slice(0, 3);
    fs.writeFileSync(path.join(nichesDir, `${niche.slug}.html`), renderNichePage(niche, related), 'utf8');
  });

  // Multilingual ES, PT, FR & DE hubs
  fs.mkdirSync(path.join(DOCS_DIR, 'es'), { recursive: true });
  fs.mkdirSync(path.join(DOCS_DIR, 'pt'), { recursive: true });
  fs.mkdirSync(path.join(DOCS_DIR, 'fr'), { recursive: true });
  fs.mkdirSync(path.join(DOCS_DIR, 'de'), { recursive: true });
  fs.writeFileSync(
    path.join(DOCS_DIR, 'es', 'overlays-obs-gratis.html'),
    renderMultilingualHub({
      lang: 'es',
      relPath: 'es/overlays-obs-gratis.html',
      title: 'Overlays OBS Gratis y Widgets HTML Sin Lag (Twitch, Kick, YouTube)',
      description:
        'Personaliza gratis en vivo pantallas Starting Soon, barra de metas, temporizador Subathon, marco de cámara y paneles Twitch sin pagar suscripciones.',
      badge: '100% Local en OBS • Cero Cuotas Mensuales',
      h1: 'Overlays y Widgets Gratis para OBS Studio en Español',
      lead: 'Personaliza 7 tipos de widgets animados en tu navegador y descárgalos en HTML puro sin lag ni servidores externos. Empieza gratis con Minimal Glass o desbloquea los 6 temas Pro.',
      studioQuery: '?lang=es#studio',
      navStudio: 'Estudio en Vivo',
      navTools: 'Herramientas Gratis',
      navNiches: 'Guías por Juego',
      ctaStudio: 'Abrir Estudio en Español (Gratis)',
      ctaPro: 'Desbloquear Suite Pro — 19€',
      sec1Title: 'Qué incluye StreamCraft Studio (Gratis + Pro)',
      bullets: [
        '7 widgets OBS independientes gratis con Minimal Glass (Starting Soon, Barra de Metas, Subathon Timer, Webcam 16:9 y 4:3, Redes, Ticker y Chat).',
        'Suite Pro de pago único (19€ por PayPal en Payhip): 42 widgets HTML en 6 temas + 6 hojas CSS para StreamElements/Streamlabs + Licencia Comercial.',
        'Cero caídas ni dependencias cloud: funciona incluso grabando sin conexión a internet.',
      ],
      sec2Title: 'Más herramientas gratis para streamers',
      toolPanel: 'Generador Paneles Twitch (PNG)',
      toolSound: 'Sintetizador Sonidos Alerta (.WAV)',
      toolCalc: 'Calculadora Bitrate OBS y Subathon',
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(DOCS_DIR, 'pt', 'overlays-obs-gratis.html'),
    renderMultilingualHub({
      lang: 'pt',
      relPath: 'pt/overlays-obs-gratis.html',
      title: 'Overlay OBS Grátis e Widgets HTML Leves para Twitch, Kick e YouTube',
      description:
        'Crie telas Starting Soon, barra de metas, timer de subathon e moldura de webcam para OBS Studio grátis no navegador sem mensalidade.',
      badge: '100% Local no OBS • Zero Lag na Nuvem',
      h1: 'Overlays e Widgets Grátis para OBS Studio (Twitch, Kick e YouTube)',
      lead: 'Personalize 7 widgets animados em tempo real e baixe arquivos .html leves que rodam direto no OBS como Arquivo Local — sem mensalidade.',
      studioQuery: '#studio',
      navStudio: 'Estúdio ao Vivo',
      navTools: 'Ferramentas Grátis',
      navNiches: 'Guias por Jogo',
      ctaStudio: 'Abrir Estúdio Grátis Agora',
      ctaPro: 'Desbloquear Pacote Pro — 19€',
      sec1Title: 'O que vem no StreamCraft Studio',
      bullets: [
        '7 widgets HTML gratuitos no tema Minimal Glass: Tela Inicial com timer, Barra de Metas, Timer Subathon/Pomodoro, Moldura Webcam 16:9/4:3, Redes, Ticker e Chat.',
        'Pacote Pro com pagamento único (19€ via PayPal no Payhip ou $19 no itch.io): 42 widgets HTML em 6 temas + 6 CSS para StreamElements + Licença Comercial.',
        'Zero dependência de servidores externos e impacto mínimo na GPU/CPU.',
      ],
      sec2Title: 'Ferramentas gratuitas extras',
      toolPanel: 'Criador de Painéis Twitch (PNG)',
      toolSound: 'Gerador de Sons de Alerta (.WAV)',
      toolCalc: 'Calculadora OBS Bitrate e Subathon',
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(DOCS_DIR, 'fr', 'overlays-obs-gratuits.html'),
    renderMultilingualHub({
      lang: 'fr',
      relPath: 'fr/overlays-obs-gratuits.html',
      title: 'Overlays OBS Gratuits & Widgets HTML Sans Lag (Twitch, Kick, YouTube)',
      description:
        'Personnalisez gratuitement vos écrans Starting Soon, barres de followers, minuteurs Subathon et cadres webcam pour OBS Studio sans abonnement.',
      badge: '100% Local dans OBS • Zéro Abonnement',
      h1: 'Overlays et Widgets Gratuits pour OBS Studio en Français',
      lead: 'Personnalisez 7 widgets animés en direct et téléchargez des fichiers .html locaux ultra-légers pour OBS Studio et Streamlabs sans latence cloud.',
      studioQuery: '#studio',
      navStudio: 'Studio Live',
      navTools: '8 Outils Gratuits',
      navNiches: 'Guides par Jeu',
      ctaStudio: 'Ouvrir le Studio Gratuit',
      ctaPro: 'Débloquer Pack Pro — 19€',
      sec1Title: 'Inclus dans StreamCraft Studio',
      bullets: [
        '7 widgets OBS gratuits avec le thème Minimal Glass (Starting Soon, Barre de Goals, Timer Subathon/Pomodoro, Cadre Webcam 16:9 & 4:3, Réseaux, Ticker, Chat).',
        'Suite Pro à paiement unique (19€ via PayPal sur Payhip ou $19 sur itch.io) : 42 widgets HTML en 6 thèmes + 6 CSS StreamElements + Licence Commerciale.',
        'Aucune dépendance serveur et impact CPU/GPU quasi nul.',
      ],
      sec2Title: 'Autres outils gratuits pour créateurs',
      toolPanel: 'Créateur Panneaux Twitch (PNG)',
      toolSound: 'Synthétiseur Sons Alerte (.WAV)',
      toolCalc: 'Calculateur Bitrate OBS & Subathon',
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(DOCS_DIR, 'de', 'kostenlose-obs-overlays.html'),
    renderMultilingualHub({
      lang: 'de',
      relPath: 'de/kostenlose-obs-overlays.html',
      title: 'Kostenlose OBS Overlays & HTML Widgets Ohne Abo (Twitch, Kick, YouTube)',
      description:
        'Erstelle animierte Starting-Soon-Screens, Goal-Bars, Subathon-Timer, Webcam-Rahmen und Twitch-Panels direkt im Browser als lokale HTML-Dateien.',
      badge: '100% Lokal in OBS • Kein Monatsabo',
      h1: 'Kostenlose OBS Studio Overlays & Widgets auf Deutsch',
      lead: 'Passe 7 animierte Widgets live im Browser an und lade sie als ultraleichte lokale .html-Dateien für OBS & Streamlabs herunter.',
      studioQuery: '#studio',
      navStudio: 'Live-Studio',
      navTools: '8 Gratis-Tools',
      navNiches: 'Game-Guides',
      ctaStudio: 'Kostenloses Studio Öffnen',
      ctaPro: 'Pro-Suite Freischalten — 19€',
      sec1Title: 'Was in StreamCraft Studio enthalten ist',
      bullets: [
        '7 kostenlose OBS-Widgets im Theme Minimal Glass (Starting Soon Timer, Goal-Bar, Subathon/Pomodoro Uhr, Webcam-Rahmen 16:9 & 4:3, Socials, Ticker, Chat).',
        'Pro-Suite Einmalzahlung (19€ via PayPal auf Payhip oder $19 auf itch.io): 42 HTML-Widgets in 6 Themes + 6 StreamElements CSS + Kommerzielle Lizenz.',
        'Null Cloud-Abhängigkeit, 60 FPS Performance auch offline.',
      ],
      sec2Title: 'Weitere kostenlose Streamer-Tools',
      toolPanel: 'Twitch Panel Generator (PNG)',
      toolSound: 'Alert Sound Synthesizer (.WAV)',
      toolCalc: 'OBS Bitrate & Subathon Rechner',
    }),
    'utf8'
  );

  // SEO discovery & IndexNow verification files
  fs.writeFileSync(
    path.join(DOCS_DIR, `${STUDIO_CONFIG.indexNowKey}.txt`),
    STUDIO_CONFIG.indexNowKey,
    'utf8'
  );
  fs.writeFileSync(
    path.join(DOCS_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${STUDIO_CONFIG.links.liveSiteUrl}sitemap.xml\n`,
    'utf8'
  );
  fs.writeFileSync(path.join(DOCS_DIR, 'sitemap.xml'), buildSitemapXml(niches), 'utf8');
  fs.writeFileSync(path.join(DOCS_DIR, 'feed.xml'), buildRssFeedXml(niches), 'utf8');
  fs.writeFileSync(path.join(DOCS_DIR, 'llms.txt'), buildLlmsTxt(niches), 'utf8');

  // Sync marketing web assets into docs/assets if present
  if (fs.existsSync(MARKETING_ASSETS_DIR)) {
    for (const assetName of ['og-banner.png', 'shot-1-themes-grid.png', 'shot-2-widgets-showcase.png', 'preview-animated-showcase.gif']) {
      const srcAsset = path.join(MARKETING_ASSETS_DIR, assetName);
      if (fs.existsSync(srcAsset)) {
        fs.copyFileSync(srcAsset, path.join(DOCS_DIR, 'assets', assetName));
      }
    }
  }

  // Sync generated public web artifacts to repo root too so GitHub Pages works from either / or /docs
  const rootFiles = [
    '.nojekyll',
    'index.html',
    'styles.css',
    'BingSiteAuth.xml',
    'googleabbc17fff21951fb.html',
    `${STUDIO_CONFIG.indexNowKey}.txt`,
    'robots.txt',
    'sitemap.xml',
    'feed.xml',
    'llms.txt',
    ...SEO_PAGES.map((p) => p.filename),
  ];
  for (const fileName of rootFiles) {
    const srcFile = path.join(DOCS_DIR, fileName);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(ROOT, fileName));
    }
  }
  if (fs.existsSync(path.join(DOCS_DIR, 'status.json'))) {
    fs.copyFileSync(path.join(DOCS_DIR, 'status.json'), path.join(ROOT, 'status.json'));
  }
  for (const dirName of ['assets', 'tools', 'gameforge', 'pixelforge', 'loopforge', 'vfxforge', 'uiforge', 'niches', 'es', 'pt', 'fr', 'de']) {
    const srcSub = path.join(DOCS_DIR, dirName);
    const destSub = path.join(ROOT, dirName);
    fs.rmSync(destSub, { recursive: true, force: true });
    copyRecursive(srcSub, destSub);
  }

  if (skipZips) {
    console.log('2/5 Skipping Windows ZIP packaging (--skip-zips or non-Windows platform).');
    console.log(`Build complete: ${niches.length} niche pages + tools + ES/PT hubs + SEO built in docs/.`);
    return;
  }

  console.log('2/5 Generating 42 widgets + 6 CSS in staging...');
  fs.mkdirSync(DIST_DIR, { recursive: true });
  cleanDir(STAGING_DIR);
  const freeStage = path.join(STAGING_DIR, 'free');
  const proStage = path.join(STAGING_DIR, 'pro');
  const proCssDir = path.join(proStage, 'streamelements-css');
  fs.mkdirSync(freeStage, { recursive: true });
  fs.mkdirSync(proStage, { recursive: true });
  fs.mkdirSync(proCssDir, { recursive: true });

  const freeTheme = THEMES.find((t) => t.tier === 'free') || THEMES[0];
  for (const widget of WIDGETS) {
    const html = generateWidgetHtml(widget.id, freeTheme.id, { previewWatermark: false });
    fs.writeFileSync(path.join(freeStage, `${freeTheme.id}-${widget.fileSlug}.html`), html, 'utf8');
  }
  fs.writeFileSync(path.join(freeStage, 'README-OBS-SETUP.txt'), README_OBS_SETUP, 'utf8');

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

  console.log(`5/5 Build complete: ${niches.length} niche pages + 4 tools + ES/PT hubs + ZIPs.`);
}

build();
