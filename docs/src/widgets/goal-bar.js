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
 * Generates a transparent-background OBS Goal Bar overlay widget (.html).
 * Ideal OBS Browser Source size: 800 x 160.
 */
export function generateGoalBarHtml(theme, options = {}) {
  const label = options.label || 'Follower Goal';
  const current = Math.max(0, toFiniteNumber(options.current, 340));
  const target = Math.max(1, toFiniteNumber(options.target, 500));
  const unit = options.unit ?? 'Followers';
  const wm = Boolean(options.previewWatermark);

  const safeDefaults = { label, current, target, unit };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(label)} — StreamCraft Goal Bar</title>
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
    .goal-card {
      width: min(760px, 92vw);
      padding: 18px 24px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 16px 40px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      transition: transform 0.35s ease;
    }
    .goal-card.completed {
      animation: celebrate 1.8s ease-in-out infinite;
    }
    .header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }
    .goal-label {
      font-family: var(--font-display);
      font-size: clamp(16px, 2.5vw, 22px);
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--text);
    }
    .goal-stats {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: clamp(14px, 2vw, 18px);
      font-weight: 700;
      color: var(--muted);
    }
    .goal-stats strong {
      color: var(--text);
    }
    .pct-badge {
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid var(--border);
      color: var(--secondary);
      font-size: 13px;
      font-weight: 800;
    }
    .track {
      position: relative;
      width: 100%;
      height: 22px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.42);
      border: 1px solid rgba(255, 255, 255, 0.12);
      overflow: hidden;
    }
    .fill {
      position: relative;
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--primary), var(--secondary));
      box-shadow: var(--glow);
      transition: width 1.1s cubic-bezier(0.22, 1, 0.36, 1);
      overflow: hidden;
    }
    .fill::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        110deg,
        transparent 0%,
        rgba(255, 255, 255, 0.38) 45%,
        transparent 75%
      );
      transform: translateX(-100%);
      animation: shimmer 2.4s infinite;
    }
    @keyframes shimmer {
      100% { transform: translateX(180%); }
    }
    @keyframes celebrate {
      0%, 100% { transform: scale(1); filter: brightness(1); }
      50% { transform: scale(1.015); filter: brightness(1.16); }
    }
  </style>
</head>
<body>
  <div class="goal-card" id="goal-card">
    <div class="header">
      <div class="goal-label" id="goal-label">${escapeHtml(label)}</div>
      <div class="goal-stats">
        <span id="goal-numbers"><strong>${current}</strong> / ${target} ${escapeHtml(unit)}</span>
        <span class="pct-badge" id="goal-pct">0%</span>
      </div>
    </div>
    <div class="track">
      <div class="fill" id="goal-fill"></div>
    </div>
  </div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initGoalBar() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const label = params.get('label') || cfg.label;
      const cParam = params.get('current');
      const tParam = params.get('target');
      const current = cParam !== null && !Number.isNaN(Number(cParam)) ? Math.max(0, Number(cParam)) : cfg.current;
      const target = tParam !== null && !Number.isNaN(Number(tParam)) ? Math.max(1, Number(tParam)) : cfg.target;
      const unit = params.get('unit') !== null ? params.get('unit') : cfg.unit;

      const pctRaw = (current / target) * 100;
      const pctClamped = Math.max(0, Math.min(100, pctRaw));
      const pctLabel = Math.round(pctRaw) + '%';

      document.getElementById('goal-label').textContent = label;
      const nums = document.getElementById('goal-numbers');
      nums.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = String(current);
      nums.appendChild(strong);
      nums.appendChild(document.createTextNode(' / ' + target + (unit ? ' ' + unit : '')));

      document.getElementById('goal-pct').textContent = current >= target ? 'GOAL HIT! ' + pctLabel : pctLabel;
      if (current >= target) {
        document.getElementById('goal-card').classList.add('completed');
      }

      requestAnimationFrame(function () {
        document.getElementById('goal-fill').style.width = pctClamped.toFixed(1) + '%';
      });
    })();
  <\/script>
</body>
</html>`;
}
