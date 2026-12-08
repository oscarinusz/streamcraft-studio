/**
 * Shared helpers for generating self-contained, offline-capable OBS HTML widgets.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function toFiniteNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function themeCssVars(theme) {
  return `
    :root {
      --bg: ${theme.bg};
      --bg-accent: ${theme.bgAccent};
      --surface: ${theme.surface};
      --primary: ${theme.primary};
      --secondary: ${theme.secondary};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --border: ${theme.border};
      --glow: ${theme.glow};
      --radius: ${theme.radius};
      --font-display: ${theme.fontDisplay};
      --font-body: ${theme.fontBody};
    }
  `;
}

export function getThemeOverlayCss(theme) {
  if (theme.id === 'retro-crt' || theme.id === 'cyberpunk-neon') {
    return `
      .sc-scanlines {
        position: fixed;
        inset: 0;
        pointer-events: none;
        background: repeating-linear-gradient(
          to bottom,
          rgba(255, 255, 255, 0) 0px,
          rgba(255, 255, 255, 0) 2px,
          rgba(0, 0, 0, 0.22) 3px,
          rgba(0, 0, 0, 0.22) 4px
        );
        z-index: 5;
      }
    `;
  }
  return '';
}

export function getWatermarkCss(enabled) {
  if (!enabled) return '';
  return `
    .sc-pro-watermark {
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .sc-pro-watermark-band {
      transform: rotate(-18deg);
      padding: 8px 42px;
      border-radius: 999px;
      border: 1px dashed rgba(245, 158, 11, 0.55);
      background: rgba(8, 11, 18, 0.42);
      color: rgba(252, 211, 77, 0.72);
      font-family: 'Segoe UI', system-ui, sans-serif;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      white-space: nowrap;
      user-select: none;
    }
  `;
}

export function getWatermarkHtml(enabled) {
  if (!enabled) return '';
  return '<div class="sc-pro-watermark" aria-hidden="true"><div class="sc-pro-watermark-band">PRO PREVIEW • STREAMCRAFT</div></div>';
}

export const SOCIAL_PLATFORMS = [
  { id: 'twitch', label: 'Twitch', color: '#9146ff' },
  { id: 'youtube', label: 'YouTube', color: '#ff2b2b' },
  { id: 'x', label: 'X / Twitter', color: '#e2e8f0' },
  { id: 'discord', label: 'Discord', color: '#5865f2' },
  { id: 'tiktok', label: 'TikTok', color: '#25f4ee' },
  { id: 'instagram', label: 'Instagram', color: '#f472b6' },
];

export function getSocialIconsMap() {
  return {
    twitch: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 2L2 6v14h5v2h3l2-2h4l6-6V2H4zm16 11l-3 3h-5l-3 3v-3H5V4h15v9zm-4-6h-2v5h2V7zm-5 0H9v5h2V7z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.95C18.14 5.6 12 5.6 12 5.6s-6.14 0-7.86.45A2.75 2.75 0 0 0 2.2 8C1.75 9.73 1.75 12 1.75 12s0 2.27.45 4a2.75 2.75 0 0 0 1.94 1.95c1.72.45 7.86.45 7.86.45s6.14 0 7.86-.45A2.75 2.75 0 0 0 21.8 16c.45-1.73.45-4 .45-4s0-2.27-.45-4zM10 15V9l5.2 3-5.2 3z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.25l-4.9-6.4L6.45 22H3.34l7.24-8.28L2.9 2h6.4l4.43 5.86L18.9 2zm-1.1 18h1.72L8.38 3.9H6.53L17.8 20z"/></svg>',
    discord: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.27 5.33A16.3 16.3 0 0 0 15.2 4a11.3 11.3 0 0 0-.52 1.07 15.2 15.2 0 0 0-5.36 0A11.3 11.3 0 0 0 8.8 4a16.3 16.3 0 0 0-4.08 1.33C2.14 9.2 1.44 12.97 1.79 16.69A16.5 16.5 0 0 0 6.8 19.2a12.5 12.5 0 0 0 1.08-1.74 10.6 10.6 0 0 1-1.7-.82c.14-.1.28-.21.41-.32a11.7 11.7 0 0 0 10.82 0c.13.11.27.22.41.32-.55.33-1.12.6-1.7.82.31.61.67 1.2 1.08 1.74a16.5 16.5 0 0 0 5.01-2.51c.41-4.31-.7-8.05-2.94-11.36zM8.68 14.37c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2 1.8.9 1.79 2-.79 2-1.79 2zm6.64 0c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2 1.8.9 1.79 2-.8 2-1.79 2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3a5.5 5.5 0 0 0 4 4v3a8.5 8.5 0 0 1-4-1.1V15a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a2.9 2.9 0 1 0 2 2.8V3h3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zm5.25-3.25a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1z"/></svg>',
  };
}

/**
 * Returns self-contained JS code to animate the background <canvas id="bg-canvas">.
 */
export function buildCanvasRendererScript(theme) {
  return `
    (function initCanvas() {
      const canvas = document.getElementById('bg-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const effect = ${safeJsonForScript(theme.canvasEffect)};
      const primary = ${safeJsonForScript(theme.primary)};
      const secondary = ${safeJsonForScript(theme.secondary)};
      const bg = ${safeJsonForScript(theme.bg)};
      const bgAccent = ${safeJsonForScript(theme.bgAccent)};

      let w = 0;
      let h = 0;
      function resize() {
        w = canvas.width = window.innerWidth || 1920;
        h = canvas.height = window.innerHeight || 1080;
      }
      resize();
      window.addEventListener('resize', resize);

      const items = [];
      const count = effect === 'matrix' ? 42 : effect === 'orbs' ? 14 : 36;
      for (let i = 0; i < count; i++) {
        items.push({
          x: Math.random() * 1920,
          y: Math.random() * 1080,
          r: 1.5 + Math.random() * (effect === 'orbs' ? 110 : effect === 'bokeh' ? 28 : 4),
          vx: (Math.random() - 0.5) * (effect === 'orbs' ? 0.35 : 0.7),
          vy: effect === 'embers' ? -(0.6 + Math.random() * 1.4) : effect === 'matrix' ? (1.6 + Math.random() * 2.8) : (Math.random() - 0.5) * 0.6,
          alpha: 0.14 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          color: i % 2 === 0 ? primary : secondary
        });
      }

      let t = 0;
      function drawBackground() {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
        grad.addColorStop(0, bgAccent);
        grad.addColorStop(1, bg);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      function frame() {
        t += 0.016;
        drawBackground();

        if (effect === 'grid') {
          const horizon = h * 0.45;
          ctx.save();
          ctx.strokeStyle = secondary;
          ctx.globalAlpha = 0.16;
          ctx.lineWidth = 1;
          for (let i = -12; i <= 12; i++) {
            ctx.beginPath();
            ctx.moveTo(w * 0.5 + i * 26, horizon);
            ctx.lineTo(w * 0.5 + i * 190, h);
            ctx.stroke();
          }
          for (let j = 0; j < 14; j++) {
            const p = ((j / 14) + (t * 0.18)) % 1;
            const y = horizon + Math.pow(p, 2.1) * (h - horizon);
            ctx.globalAlpha = 0.08 + p * 0.25;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          ctx.restore();
        } else if (effect === 'tactical') {
          ctx.save();
          ctx.strokeStyle = primary;
          ctx.globalAlpha = 0.09;
          ctx.lineWidth = 1;
          const step = 64;
          const offset = (t * 18) % step;
          for (let x = -step; x < w + step; x += step) {
            ctx.beginPath();
            ctx.moveTo(x + offset, 0);
            ctx.lineTo(x + offset - h * 0.25, h);
            ctx.stroke();
          }
          ctx.restore();
        }

        for (let i = 0; i < items.length; i++) {
          const p = items[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -140) p.x = w + 140;
          if (p.x > w + 140) p.x = -140;
          if (p.y < -140) p.y = h + 140;
          if (p.y > h + 140) p.y = -140;

          ctx.save();
          if (effect === 'matrix') {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha * 0.65;
            ctx.font = '15px monospace';
            const glyph = ((Math.floor(t * 12 + i) % 2) === 0) ? '01' : '10';
            ctx.fillText(glyph, (p.x % w), (p.y % h));
          } else if (effect === 'orbs') {
            const g = ctx.createRadialGradient(p.x % w, p.y % h, 2, p.x % w, p.y % h, p.r);
            g.addColorStop(0, p.color);
            g.addColorStop(1, 'transparent');
            ctx.globalAlpha = 0.14;
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x % w, p.y % h, p.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(t * 2 + p.phase));
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x % w, p.y % h, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    })();
  `;
}
