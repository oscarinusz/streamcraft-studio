import {
  escapeHtml,
  getThemeOverlayCss,
  getWatermarkCss,
  getWatermarkHtml,
  safeJsonForScript,
  themeCssVars,
} from './shared.js';

/**
 * Generates a transparent-center OBS Webcam Frame overlay widget (.html).
 * Ideal OBS Browser Source size: 1280 x 720 (16:9) or 960 x 720 (4:3).
 */
export function generateWebcamFrameHtml(theme, options = {}) {
  const channelName = options.channelName || 'STREAMCRAFT';
  const tagline = options.tagline || 'LIVE BROADCAST';
  const ratio = options.ratio === '4:3' ? '4:3' : '16:9';
  const showLiveBadge = options.showLiveBadge !== false;
  const wm = Boolean(options.previewWatermark);

  const safeDefaults = { channelName, tagline, ratio, showLiveBadge };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(channelName)} — Webcam Frame</title>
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
      padding: 20px;
      font-family: var(--font-body);
      color: var(--text);
    }
    ${getThemeOverlayCss(theme)}
    ${getWatermarkCss(wm)}
    .cam-wrapper {
      position: relative;
      width: 100%;
      max-height: 100%;
      aspect-ratio: 16 / 9;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
    }
    .cam-wrapper.ratio-4-3 {
      aspect-ratio: 4 / 3;
      width: auto;
      height: 100%;
      max-width: 100%;
    }
    /* Glowing animated border with 100% transparent inner hole */
    .glow-border {
      position: absolute;
      inset: 0;
      border-radius: var(--radius);
      padding: 4px;
      box-shadow: var(--glow);
      pointer-events: none;
    }
    .glow-border::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: var(--radius);
      padding: 4px;
      background: conic-gradient(
        from 0deg,
        var(--primary),
        var(--secondary),
        transparent 35%,
        var(--primary) 65%,
        var(--secondary)
      );
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      animation: sweep 5.5s linear infinite;
    }
    .corner {
      position: absolute;
      width: 28px;
      height: 28px;
      border-color: var(--secondary);
      border-style: solid;
      pointer-events: none;
      filter: drop-shadow(0 0 8px var(--primary));
    }
    .corner.tl { top: -4px; left: -4px; border-width: 4px 0 0 4px; border-top-left-radius: var(--radius); }
    .corner.tr { top: -4px; right: -4px; border-width: 4px 4px 0 0; border-top-right-radius: var(--radius); }
    .corner.bl { bottom: -4px; left: -4px; border-width: 0 0 4px 4px; border-bottom-left-radius: var(--radius); }
    .corner.br { bottom: -4px; right: -4px; border-width: 0 4px 4px 0; border-bottom-right-radius: var(--radius); }

    .live-pill {
      position: absolute;
      top: 14px;
      left: 16px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 13px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--border);
      backdrop-filter: blur(10px);
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text);
    }
    .live-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #ef4444;
      box-shadow: 0 0 10px #ef4444;
      animation: liveBlink 1.3s ease-in-out infinite;
    }
    .nameplate {
      position: absolute;
      bottom: -14px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 8px 22px;
      border-radius: 999px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      box-shadow: var(--glow), 0 8px 24px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(14px);
      white-space: nowrap;
    }
    .np-channel {
      font-family: var(--font-display);
      font-size: clamp(14px, 2vw, 18px);
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--text);
    }
    .np-sep {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--primary);
    }
    .np-tagline {
      font-size: clamp(11px, 1.5vw, 13px);
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--secondary);
    }
    .hidden { display: none !important; }
    @keyframes sweep {
      0% { filter: hue-rotate(0deg) brightness(1); }
      50% { filter: hue-rotate(18deg) brightness(1.22); }
      100% { filter: hue-rotate(0deg) brightness(1); }
    }
    @keyframes liveBlink {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(1.25); }
    }
  </style>
</head>
<body>
  <div class="cam-wrapper ${ratio === '4:3' ? 'ratio-4-3' : ''}" id="cam-wrapper">
    <div class="glow-border"></div>
    <div class="corner tl"></div>
    <div class="corner tr"></div>
    <div class="corner bl"></div>
    <div class="corner br"></div>
    <div class="live-pill ${showLiveBadge ? '' : 'hidden'}" id="live-pill">
      <span class="live-dot"></span>
      <span>LIVE</span>
    </div>
    <div class="nameplate">
      <span class="np-channel" id="np-channel">${escapeHtml(channelName)}</span>
      <span class="np-sep"></span>
      <span class="np-tagline" id="np-tagline">${escapeHtml(tagline)}</span>
    </div>
  </div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initWebcamFrame() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const channel = params.get('channel') || cfg.channelName;
      const tagline = params.get('tagline') || cfg.tagline;
      const ratio = params.get('ratio') || cfg.ratio;
      const liveParam = params.get('live');
      const showLive = liveParam !== null ? liveParam !== 'false' && liveParam !== '0' : cfg.showLiveBadge;

      document.getElementById('np-channel').textContent = channel;
      document.getElementById('np-tagline').textContent = tagline;

      const wrapper = document.getElementById('cam-wrapper');
      if (ratio === '4:3') {
        wrapper.classList.add('ratio-4-3');
      } else {
        wrapper.classList.remove('ratio-4-3');
      }

      const pill = document.getElementById('live-pill');
      if (!showLive) pill.classList.add('hidden');
      else pill.classList.remove('hidden');
    })();
  <\/script>
</body>
</html>`;
}
