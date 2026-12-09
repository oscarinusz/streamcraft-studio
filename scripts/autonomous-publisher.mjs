import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUDIO_CONFIG } from '../src/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const DOCS_DIR = path.join(ROOT, 'docs');

const NICHES_FILE = path.join(DATA_DIR, 'niches.json');
const QUEUE_FILE = path.join(DATA_DIR, 'expansion-queue.json');
const STATE_FILE = path.join(DATA_DIR, 'engine-state.json');
const STATUS_FILE = path.join(DOCS_DIR, 'status.json');

const dryRun = process.argv.includes('--dry-run');
const skipZips = process.argv.includes('--skip-zips') || process.platform !== 'win32';

async function checkEndpoint(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'StreamCraft-Autonomous-Monitor/4.0' },
    });
    return { url, status: res.status, reachable: res.status >= 200 && res.status < 500 };
  } catch (err) {
    return { url, status: 0, reachable: false, note: err?.name || 'NetworkError' };
  } finally {
    clearTimeout(timer);
  }
}

async function pingIndexNow(niches) {
  const base = STUDIO_CONFIG.links.liveSiteUrl;
  const key = STUDIO_CONFIG.indexNowKey;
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
    `${base}es/overlays-obs-gratis.html`,
    `${base}pt/overlays-obs-gratis.html`,
    `${base}fr/overlays-obs-gratuits.html`,
    `${base}de/kostenlose-obs-overlays.html`,
    `${base}niches/index.html`,
    ...niches.slice(-36).map((n) => `${base}niches/${n.slug}.html`),
  ].slice(0, 50);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'oscarinusz.github.io',
        key,
        keyLocation: `${base}${key}.txt`,
        urlList,
      }),
    });
    return { status: res.status, submittedCount: urlList.length };
  } catch (err) {
    return { status: 0, submittedCount: urlList.length, note: err?.name || 'NetworkError' };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const niches = JSON.parse(fs.readFileSync(NICHES_FILE, 'utf8'));
  const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
  const engineState = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));

  const todayUtc = new Date().toISOString().slice(0, 10);
  const existingSlugs = new Set(niches.map((n) => n.slug));

  let drippedToday = [];
  if (todayUtc > engineState.lastPublishDate && queue.length > 0) {
    const batch = [];
    while (batch.length < 2 && queue.length > 0) {
      const candidate = dryRun ? queue[batch.length] : queue.shift();
      if (!candidate) break;
      if (!existingSlugs.has(candidate.slug)) {
        batch.push(candidate);
        existingSlugs.add(candidate.slug);
      }
      if (dryRun && batch.length >= 2) break;
    }

    drippedToday = batch;
    if (!dryRun && batch.length > 0) {
      niches.push(...batch);
      engineState.lastPublishDate = todayUtc;
      engineState.totalDripped = (engineState.totalDripped || 0) + batch.length;
      fs.writeFileSync(NICHES_FILE, JSON.stringify(niches, null, 2) + '\n', 'utf8');
      fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2) + '\n', 'utf8');
      fs.writeFileSync(STATE_FILE, JSON.stringify(engineState, null, 2) + '\n', 'utf8');
    }
  }

  console.log(
    `[Engine] Date=${todayUtc}, Dripped=${drippedToday.length}, Published=${niches.length}, Queued=${queue.length}, DryRun=${dryRun}`
  );

  if (!dryRun) {
    const buildArgs = [path.join(ROOT, 'scripts', 'build.mjs')];
    const verifyArgs = [path.join(ROOT, 'scripts', 'verify.mjs')];
    if (skipZips) {
      buildArgs.push('--skip-zips');
      verifyArgs.push('--skip-zips');
    }
    execFileSync(process.execPath, buildArgs, { cwd: ROOT, stdio: 'inherit' });
    execFileSync(process.execPath, verifyArgs, { cwd: ROOT, stdio: 'inherit' });
  }

  const endpoints = dryRun
    ? []
    : await Promise.all([
        checkEndpoint(STUDIO_CONFIG.links.liveSiteUrl),
        checkEndpoint(STUDIO_CONFIG.links.payhipPro),
        checkEndpoint(STUDIO_CONFIG.links.itchPro),
      ]);

  const indexNow = dryRun ? { skipped: true } : await pingIndexNow(niches);

  const statusPayload = {
    brand: STUDIO_CONFIG.brandName,
    version: STUDIO_CONFIG.version,
    lastCloudRunUtc: new Date().toISOString(),
    lastPublishDate: engineState.lastPublishDate,
    publishedNichesCount: niches.length,
    queuedNichesRemaining: queue.length,
    totalStaticPages: niches.length + 18,
    indexNow,
    endpoints,
  };

  if (!dryRun) {
    fs.mkdirSync(DOCS_DIR, { recursive: true });
    const serialized = JSON.stringify(statusPayload, null, 2) + '\n';
    fs.writeFileSync(STATUS_FILE, serialized, 'utf8');
    fs.writeFileSync(path.join(ROOT, 'status.json'), serialized, 'utf8');
    console.log(`[Engine] Heartbeat written to ${STATUS_FILE} and root status.json`);
  } else {
    console.log('[Engine] Dry-run complete. No files modified.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
