import {
  escapeHtml,
  getThemeOverlayCss,
  getWatermarkCss,
  getWatermarkHtml,
  safeJsonForScript,
  themeCssVars,
  toFiniteNumber,
} from './shared.js';

/**
 * Generates a transparent-background OBS bottom Live Ticker / News Bar (.html).
 * Ideal OBS Browser Source size: 1920 x 76.
 */
export function generateLiveTickerHtml(theme, options = {}) {
  const badgeText = options.badgeText || 'LIVE FEED';
  const messages =
    options.messages ||
    'New YouTube video every Friday | Join Discord for community nights | Use !socials in chat | Thank you for watching!';
  const speedSec = Math.max(8, Math.min(90, toFiniteNumber(options.speedSec, 22)));
  const wm = Boolean(options.previewWatermark);

  const safeDefaults = { badgeText, messages, speedSec };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(badgeText)} — StreamCraft Live Ticker</title>
  <style>
    ${themeCssVars(theme)}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: transparent;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 18px;
      font-family: var(--font-body);
      color: var(--text);
    }
    ${getThemeOverlayCss(theme)}
    ${getWatermarkCss(wm)}
    .ticker-shell {
      display: flex;
      align-items: center;
      width: 100%;
      height: 54px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 10px 28px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      overflow: hidden;
    }
    .ticker-badge {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      height: 100%;
      padding: 0 20px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: #060911;
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 900;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      flex-shrink: 0;
    }
    .badge-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #060911;
      animation: pulse 1.3s ease-in-out infinite;
    }
    .marquee-viewport {
      position: relative;
      flex: 1;
      overflow: hidden;
      height: 100%;
      display: flex;
      align-items: center;
      mask-image: linear-gradient(90deg, transparent 0%, #000 3%, #000 97%, transparent 100%);
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 3%, #000 97%, transparent 100%);
    }
    .marquee-track {
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
      will-change: transform;
      animation: scrollMarquee var(--speed, 22s) linear infinite;
    }
    .ticker-item {
      display: inline-flex;
      align-items: center;
      gap: 18px;
      padding-right: 36px;
      font-size: clamp(15px, 2vw, 19px);
      font-weight: 600;
      color: var(--text);
    }
    .sep {
      color: var(--primary);
      font-weight: 900;
    }
    @keyframes scrollMarquee {
      0% { transform: translateX(0%); }
      100% { transform: translateX(-50%); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(1.2); }
    }
  </style>
</head>
<body>
  <div class="ticker-shell">
    <div class="ticker-badge">
      <span class="badge-dot"></span>
      <span id="badge-text">${escapeHtml(badgeText)}</span>
    </div>
    <div class="marquee-viewport">
      <div class="marquee-track" id="marquee-track"></div>
    </div>
  </div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initTicker() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const badge = params.get('badge') || cfg.badgeText;
      const rawMsgs = params.get('messages') || cfg.messages;
      const speedParam = params.get('speed');
      const speed = speedParam !== null && !Number.isNaN(Number(speedParam))
        ? Math.max(8, Number(speedParam))
        : cfg.speedSec;

      document.getElementById('badge-text').textContent = badge;
      const track = document.getElementById('marquee-track');
      track.style.setProperty('--speed', speed + 's');

      const items = String(rawMsgs)
        .split('|')
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
      const list = items.length > 0 ? items : ['StreamCraft Live Broadcast'];

      function buildBatch() {
        const frag = document.createDocumentFragment();
        list.forEach(function (txt) {
          const span = document.createElement('span');
          span.className = 'ticker-item';
          const textNode = document.createElement('span');
          textNode.textContent = txt;
          const sep = document.createElement('span');
          sep.className = 'sep';
          sep.textContent = '◆';
          span.appendChild(textNode);
          span.appendChild(sep);
          frag.appendChild(span);
        });
        return frag;
      }

      track.innerHTML = '';
      track.appendChild(buildBatch());
      track.appendChild(buildBatch());
    })();
  <\/script>
</body>
</html>`;
}
