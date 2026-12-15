import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUDIO_CONFIG } from '../src/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NICHES_FILE = path.join(ROOT, 'data', 'niches.json');

async function main() {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  const key = STUDIO_CONFIG.indexNowKey;
  const keyUrl = `${base}${key}.txt`;

  const keyRes = await fetch(`${keyUrl}?t=${Date.now()}`);
  const keyBody = (await keyRes.text()).trim();
  if (keyRes.status !== 200 || keyBody !== key) {
    console.error(`[IndexNow] Key file not live/matching yet (${keyRes.status}) at ${keyUrl}`);
    process.exit(1);
  }

  const niches = JSON.parse(fs.readFileSync(NICHES_FILE, 'utf8'));
  const urlList = [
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
    `${base}gameforge/index.html`,
    `${base}pixelforge/index.html`,
    `${base}loopforge/index.html`,
    `${base}vfxforge/index.html`,
    `${base}uiforge/index.html`,
    `${base}free-obs-countdown-timer.html`,
    `${base}free-obs-goal-bar.html`,
    `${base}free-obs-webcam-frame.html`,
    `${base}obs-cyberpunk-lofi-overlays.html`,
    `${base}free-godot-sound-effects-wav.html`,
    `${base}free-pixel-art-rpg-icons-tileset.html`,
    `${base}free-2d-explosion-vfx-spritesheet.html`,
    `${base}free-seamless-game-music-loops-wav.html`,
    `${base}free-game-ui-hud-menu-kit.html`,
    `${base}free-16x16-dungeon-tileset-pixel-art.html`,
    `${base}free-8bit-chiptune-boss-music-loops.html`,
    `${base}free-local-obs-stream-alerts-html.html`,
    `${base}free-no-ai-indie-game-assets-cc0.html`,
    `${base}free-pixel-tileset-map-previewer-online.html`,
    `${base}free-godot-4-2d-shaders-gdshader.html`,
    `${base}godot-4-inventory-dialogue-combat-template.html`,
    `${base}godot-4-camera-shake-hitstop-script.html`,
    `${base}es/overlays-obs-gratis.html`,
    `${base}pt/overlays-obs-gratis.html`,
    `${base}fr/overlays-obs-gratuits.html`,
    `${base}de/kostenlose-obs-overlays.html`,
    `${base}niches/index.html`,
    ...niches.map((n) => `${base}niches/${n.slug}.html`),
  ];

  const payload = {
    host: 'oscarinusz.github.io',
    key,
    keyLocation: keyUrl,
    urlList,
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  console.log(`[IndexNow] Submitted ${urlList.length} URLs -> HTTP ${res.status} ${text ? '| ' + text : ''}`);
  if (res.status !== 200 && res.status !== 202) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
