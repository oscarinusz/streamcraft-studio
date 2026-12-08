import {
  escapeHtml,
  getSocialIconsMap,
  getThemeOverlayCss,
  getWatermarkCss,
  getWatermarkHtml,
  safeJsonForScript,
  SOCIAL_PLATFORMS,
  themeCssVars,
  toFiniteNumber,
} from './shared.js';

/**
 * Generates a transparent-background OBS Social Rotator widget (.html).
 * Ideal OBS Browser Source size: 520 x 110.
 */
export function generateSocialRotatorHtml(theme, options = {}) {
  const intervalSec = Math.max(2, Math.min(60, toFiniteNumber(options.intervalSec, 5)));
  const wm = Boolean(options.previewWatermark);
  const rawItems = Array.isArray(options.items) && options.items.length > 0
    ? options.items
    : [
        { platform: 'twitch', handle: 'twitch.tv/streamcraft' },
        { platform: 'youtube', handle: '@StreamCraftStudio' },
        { platform: 'x', handle: '@streamcraft' },
        { platform: 'discord', handle: 'discord.gg/stream' },
        { platform: 'tiktok', handle: '@streamcraft' },
        { platform: 'instagram', handle: '@streamcraft.tv' },
      ];

  const items = rawItems.filter((item) => item && item.handle && String(item.handle).trim() !== '');
  const icons = getSocialIconsMap();
  const safeDefaults = {
    intervalSec,
    items: items.length > 0 ? items : [{ platform: 'twitch', handle: 'twitch.tv/streamcraft' }],
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Social Rotator — StreamCraft Studio</title>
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
      font-family: var(--font-body);
      color: var(--text);
    }
    ${getThemeOverlayCss(theme)}
    ${getWatermarkCss(wm)}
    .pill {
      position: relative;
      display: flex;
      align-items: center;
      gap: 14px;
      width: min(490px, 92vw);
      padding: 12px 20px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 12px 32px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      overflow: hidden;
    }
    .icon-box {
      width: 44px;
      height: 44px;
      border-radius: calc(var(--radius) * 0.65);
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--primary);
      box-shadow: inset 0 0 14px rgba(0, 0, 0, 0.25);
    }
    .icon-box svg {
      width: 24px;
      height: 24px;
    }
    .text-wrap {
      display: flex;
      flex-direction: column;
      min-width: 0;
      transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease;
    }
    .text-wrap.exit {
      opacity: 0;
      transform: translateY(-14px);
    }
    .text-wrap.enter {
      opacity: 0;
      transform: translateY(14px);
    }
    .platform-name {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--secondary);
      margin-bottom: 2px;
    }
    .handle {
      font-family: var(--font-display);
      font-size: clamp(17px, 3vw, 22px);
      font-weight: 700;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .progress-bar {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 3px;
      width: 100%;
      background: linear-gradient(90deg, var(--primary), var(--secondary));
      transform-origin: left center;
      transform: scaleX(0);
    }
  </style>
</head>
<body>
  <div class="pill" id="rotator-pill">
    <div class="icon-box" id="icon-box">${icons[safeDefaults.items[0].platform] || icons.twitch}</div>
    <div class="text-wrap" id="text-wrap">
      <div class="platform-name" id="platform-name">${escapeHtml(safeDefaults.items[0].platform)}</div>
      <div class="handle" id="handle-text">${escapeHtml(safeDefaults.items[0].handle)}</div>
    </div>
    <div class="progress-bar" id="progress-bar"></div>
  </div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initRotator() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const icons = ${safeJsonForScript(icons)};
      const labels = ${safeJsonForScript(
        Object.fromEntries(SOCIAL_PLATFORMS.map((p) => [p.id, p.label]))
      )};
      const params = new URLSearchParams(window.location.search);

      const ivParam = params.get('interval');
      const intervalSec = ivParam !== null && !Number.isNaN(Number(ivParam))
        ? Math.max(2, Number(ivParam))
        : cfg.intervalSec;

      const overrideItems = [];
      ['twitch', 'youtube', 'x', 'discord', 'tiktok', 'instagram'].forEach(function (plat) {
        const val = params.get(plat);
        if (val && val.trim() !== '') {
          overrideItems.push({ platform: plat, handle: val.trim() });
        }
      });

      const list = overrideItems.length > 0 ? overrideItems : cfg.items;
      let idx = 0;

      const iconBox = document.getElementById('icon-box');
      const textWrap = document.getElementById('text-wrap');
      const platformEl = document.getElementById('platform-name');
      const handleEl = document.getElementById('handle-text');
      const bar = document.getElementById('progress-bar');

      function restartProgress() {
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(0)';
        void bar.offsetWidth;
        bar.style.transition = 'transform ' + intervalSec + 's linear';
        bar.style.transform = 'scaleX(1)';
      }

      function renderItem(item) {
        iconBox.innerHTML = icons[item.platform] || icons.twitch;
        platformEl.textContent = labels[item.platform] || item.platform;
        handleEl.textContent = item.handle;
        restartProgress();
      }

      renderItem(list[0]);

      if (list.length > 1) {
        setInterval(function () {
          textWrap.classList.add('exit');
          setTimeout(function () {
            idx = (idx + 1) % list.length;
            textWrap.classList.remove('exit');
            textWrap.classList.add('enter');
            renderItem(list[idx]);
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                textWrap.classList.remove('enter');
              });
            });
          }, 340);
        }, intervalSec * 1000);
      }
    })();
  <\/script>
</body>
</html>`;
}
