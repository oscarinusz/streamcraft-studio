import {
  buildCanvasRendererScript,
  escapeHtml,
  getSocialIconsMap,
  getThemeOverlayCss,
  getWatermarkCss,
  getWatermarkHtml,
  safeJsonForScript,
  themeCssVars,
  toFiniteNumber,
} from './shared.js';

export const SCENE_MODES = [
  { id: 'Starting Soon', label: 'Starting Soon' },
  { id: 'Be Right Back', label: 'Be Right Back' },
  { id: 'Intermission', label: 'Intermission' },
  { id: 'Stream Ending', label: 'Stream Ending' },
];

/**
 * Generates a standalone 1920x1080 responsive OBS Scene Screen widget (.html).
 */
export function generateSceneScreenHtml(theme, options = {}) {
  const mode = options.mode || 'Starting Soon';
  const title = options.title || mode.toUpperCase();
  const subtitle = options.subtitle || 'Grab a drink, say hi in chat — going live shortly';
  const channelName = options.channelName || 'STREAMCRAFT';
  const minutes = Math.max(0, Math.min(180, toFiniteNumber(options.minutes, 5)));
  const showTimer = options.showTimer !== false;
  const wm = Boolean(options.previewWatermark);
  const socials = Array.isArray(options.socials) && options.socials.length > 0
    ? options.socials
    : [
        { platform: 'twitch', handle: '/streamcraft' },
        { platform: 'youtube', handle: '@streamcraft' },
        { platform: 'discord', handle: 'discord.gg/stream' },
      ];

  const icons = getSocialIconsMap();
  const safeDefaults = {
    mode,
    title,
    subtitle,
    channelName,
    minutes,
    showTimer,
    socials,
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(channelName)} — ${escapeHtml(title)}</title>
  <style>
    ${themeCssVars(theme)}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
    }
    #bg-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
    }
    ${getThemeOverlayCss(theme)}
    ${getWatermarkCss(wm)}
    .stage {
      position: relative;
      z-index: 10;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: clamp(20px, 4vw, 64px);
      text-align: center;
    }
    .card {
      position: relative;
      max-width: 1120px;
      width: 100%;
      padding: clamp(28px, 5vw, 72px) clamp(24px, 5vw, 80px);
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 28px 80px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      animation: floatIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px;
      margin-bottom: clamp(14px, 2vw, 24px);
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.05);
      color: var(--secondary);
      font-size: clamp(12px, 1.3vw, 16px);
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 12px var(--primary);
      animation: pulseDot 1.6s ease-in-out infinite;
    }
    h1 {
      font-family: var(--font-display);
      font-size: clamp(32px, 6.2vw, 88px);
      line-height: 1.05;
      letter-spacing: 0.04em;
      color: var(--text);
      text-shadow: 0 0 32px rgba(255, 255, 255, 0.14);
      margin-bottom: clamp(10px, 1.6vw, 18px);
    }
    .subtitle {
      font-size: clamp(14px, 1.8vw, 24px);
      color: var(--muted);
      max-width: 780px;
      margin: 0 auto clamp(20px, 3vw, 38px);
      line-height: 1.45;
    }
    .timer-wrap {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      padding: clamp(12px, 2vw, 22px) clamp(24px, 4vw, 48px);
      border-radius: calc(var(--radius) * 0.75);
      border: 1px solid var(--border);
      background: rgba(0, 0, 0, 0.28);
      box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.3);
      margin-bottom: clamp(20px, 3vw, 36px);
    }
    .timer-digits {
      font-family: 'Cascadia Mono', 'Consolas', monospace;
      font-size: clamp(36px, 6vw, 84px);
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--primary);
      text-shadow: var(--glow);
      animation: timerPulse 2s ease-in-out infinite;
    }
    .timer-digits.finished {
      font-size: clamp(28px, 4.5vw, 60px);
      color: var(--secondary);
    }
    .socials {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: clamp(10px, 1.5vw, 18px);
    }
    .social-pill {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 8px 16px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border);
      color: var(--text);
      font-size: clamp(12px, 1.25vw, 16px);
      font-weight: 600;
    }
    .social-pill svg {
      width: 18px;
      height: 18px;
      color: var(--primary);
      flex-shrink: 0;
    }
    .hidden { display: none !important; }
    @keyframes floatIn {
      from { opacity: 0; transform: translateY(18px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes pulseDot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.35); opacity: 0.55; }
    }
    @keyframes timerPulse {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.18); }
    }
  </style>
</head>
<body>
  <canvas id="bg-canvas"></canvas>
  <div class="sc-scanlines"></div>
  <main class="stage">
    <section class="card">
      <div class="badge">
        <span class="dot"></span>
        <span id="channel-label">${escapeHtml(channelName)}</span>
        <span>•</span>
        <span id="mode-label">${escapeHtml(mode)}</span>
      </div>
      <h1 id="main-title">${escapeHtml(title)}</h1>
      <p class="subtitle" id="sub-title">${escapeHtml(subtitle)}</p>
      <div class="timer-wrap ${showTimer ? '' : 'hidden'}" id="timer-wrap">
        <div class="timer-digits" id="timer-display">05:00</div>
      </div>
      <div class="socials" id="socials-strip">
        ${socials
          .map(
            (s) =>
              `<div class="social-pill">${icons[s.platform] || icons.twitch}<span>${escapeHtml(
                s.handle
              )}</span></div>`
          )
          .join('')}
      </div>
    </section>
  </main>
  ${getWatermarkHtml(wm)}
  <script>
    ${buildCanvasRendererScript(theme)}
    (function initScene() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const channel = params.get('channel') || cfg.channelName;
      const mode = params.get('mode') || cfg.mode;
      const title = params.get('title') || (params.get('mode') ? mode.toUpperCase() : cfg.title);
      const subtitle = params.get('subtitle') || cfg.subtitle;
      const minsParam = params.get('mins');
      const mins = minsParam !== null && !Number.isNaN(Number(minsParam)) ? Math.max(0, Number(minsParam)) : cfg.minutes;
      const timerParam = params.get('timer');
      const showTimer = timerParam !== null ? timerParam !== 'false' && timerParam !== '0' : cfg.showTimer;

      document.getElementById('channel-label').textContent = channel;
      document.getElementById('mode-label').textContent = mode;
      document.getElementById('main-title').textContent = title;
      document.getElementById('sub-title').textContent = subtitle;

      const wrap = document.getElementById('timer-wrap');
      const display = document.getElementById('timer-display');
      if (!showTimer) {
        wrap.classList.add('hidden');
        return;
      }

      let remaining = Math.round(mins * 60);
      function renderTime() {
        if (remaining <= 0) {
          display.textContent = 'LIVE SOON!';
          display.classList.add('finished');
          return;
        }
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        display.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }
      renderTime();
      if (remaining > 0) {
        const iv = setInterval(function () {
          remaining -= 1;
          renderTime();
          if (remaining <= 0) clearInterval(iv);
        }, 1000);
      }
    })();
  <\/script>
</body>
</html>`;
}
