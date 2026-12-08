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
 * Generates ready-to-paste Custom CSS for StreamElements / Streamlabs / OBS Twitch Chat.
 */
export function generateStreamElementsCss(theme) {
  return `/* =========================================================
   StreamCraft Studio — Chat Overlay Custom CSS (${theme.name})
   Paste into StreamElements / Streamlabs Custom CSS tab
   ========================================================= */
:root {
  --sc-surface: ${theme.surface};
  --sc-primary: ${theme.primary};
  --sc-secondary: ${theme.secondary};
  --sc-text: ${theme.text};
  --sc-muted: ${theme.muted};
  --sc-border: ${theme.border};
  --sc-glow: ${theme.glow};
  --sc-radius: ${theme.radius};
  --sc-font: ${theme.fontBody};
}

html, body, #log {
  background: transparent !important;
  font-family: var(--sc-font) !important;
  color: var(--sc-text) !important;
}

.message-row, #log > div {
  background: var(--sc-surface) !important;
  border: 1.5px solid var(--sc-border) !important;
  border-left: 4px solid var(--sc-primary) !important;
  border-radius: var(--sc-radius) !important;
  box-shadow: var(--sc-glow), 0 8px 22px rgba(0, 0, 0, 0.4) !important;
  padding: 10px 14px !important;
  margin-bottom: 10px !important;
  backdrop-filter: blur(12px) !important;
  animation: scSlideIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both !important;
}

.user-name, .name {
  color: var(--sc-secondary) !important;
  font-weight: 800 !important;
  letter-spacing: 0.03em !important;
}

.message-text, .message {
  color: var(--sc-text) !important;
  line-height: 1.4 !important;
}

@keyframes scSlideIn {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
`;
}

/**
 * Generates a transparent-background OBS Animated Chat Box preview & local showcase (.html).
 * Ideal OBS Browser Source size: 480 x 620.
 */
export function generateChatBoxThemeHtml(theme, options = {}) {
  const channelName = options.channelName || 'STREAMCRAFT';
  const speedSec = Math.max(1.5, Math.min(10, toFiniteNumber(options.speedSec, 2.8)));
  const wm = Boolean(options.previewWatermark);

  const sampleMessages = [
    { role: 'MOD', user: 'PixelMod', msg: `Welcome to ${channelName}'s stream! Drop a !hi in chat` },
    { role: 'SUB', user: 'NovaKnight', msg: 'Those smooth animations look SO clean on stream!' },
    { role: 'VIP', user: 'LofiCat', msg: 'Zero lag and no cloud outages — love this overlay setup' },
    { role: 'STREAMER', user: channelName, msg: 'Appreciate you all hanging out tonight!' },
    { role: 'VIEWER', user: 'CyberFox', msg: 'Hype in the chat!! Let us hit the goal bar!' },
  ];

  const safeDefaults = { channelName, speedSec, sampleMessages };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(channelName)} — Chat Box Theme (${escapeHtml(theme.name)})</title>
  <style>
    ${themeCssVars(theme)}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: transparent;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 16px;
      font-family: var(--font-body);
      color: var(--text);
    }
    ${getThemeOverlayCss(theme)}
    ${getWatermarkCss(wm)}
    .chat-feed {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: min(450px, 100%);
      margin: 0 auto;
    }
    .msg-bubble {
      padding: 11px 15px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-left: 4px solid var(--primary);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 10px 26px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      animation: popUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .msg-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .role-badge {
      padding: 2px 7px;
      border-radius: 6px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: #050811;
      font-size: 10px;
      font-weight: 900;
      letter-spacing: 0.08em;
    }
    .username {
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 800;
      color: var(--secondary);
    }
    .msg-body {
      font-size: 14px;
      line-height: 1.4;
      color: var(--text);
    }
    @keyframes popUp {
      from { opacity: 0; transform: translateY(16px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  </style>
</head>
<body>
  <div class="chat-feed" id="chat-feed"></div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initChatPreview() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const channel = params.get('channel') || cfg.channelName;
      const speedParam = params.get('speed');
      const speedSec = speedParam !== null && !Number.isNaN(Number(speedParam))
        ? Math.max(1.5, Number(speedParam))
        : cfg.speedSec;

      const feed = document.getElementById('chat-feed');
      const pool = cfg.sampleMessages.map(function (m) {
        return {
          role: m.role,
          user: m.role === 'STREAMER' ? channel : m.user,
          msg: m.msg.replace('STREAMCRAFT', channel)
        };
      });

      function pushMsg(item) {
        const card = document.createElement('div');
        card.className = 'msg-bubble';

        const head = document.createElement('div');
        head.className = 'msg-head';
        const badge = document.createElement('span');
        badge.className = 'role-badge';
        badge.textContent = item.role;
        const uname = document.createElement('span');
        uname.className = 'username';
        uname.textContent = item.user;
        head.appendChild(badge);
        head.appendChild(uname);

        const body = document.createElement('div');
        body.className = 'msg-body';
        body.textContent = item.msg;

        card.appendChild(head);
        card.appendChild(body);
        feed.appendChild(card);

        while (feed.children.length > 4) {
          feed.removeChild(feed.firstElementChild);
        }
      }

      let idx = 0;
      for (let i = 0; i < 3; i++) {
        pushMsg(pool[idx % pool.length]);
        idx += 1;
      }

      setInterval(function () {
        pushMsg(pool[idx % pool.length]);
        idx += 1;
      }, speedSec * 1000);
    })();
  <\/script>
</body>
</html>`;
}
