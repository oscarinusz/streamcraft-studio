import {
  escapeHtml,
  getThemeOverlayCss,
  getWatermarkCss,
  getWatermarkHtml,
  safeJsonForScript,
  themeCssVars,
  toFiniteNumber,
} from './shared.js';

export const SUBATHON_MODES = ['Subathon', 'Pomodoro', 'Countdown'];

/**
 * Generates a transparent-background OBS Subathon / Pomodoro / Countdown Timer (.html).
 * Ideal OBS Browser Source size: 640 x 180.
 */
export function generateSubathonTimerHtml(theme, options = {}) {
  const mode = SUBATHON_MODES.includes(options.mode) ? options.mode : 'Subathon';
  const label = options.label || (mode === 'Pomodoro' ? 'FOCUS SESSION' : mode === 'Countdown' ? 'STREAM COUNTDOWN' : 'SUBATHON TIMER');
  const hours = Math.max(0, Math.min(999, toFiniteNumber(options.hours, 2)));
  const minutes = Math.max(0, Math.min(59, toFiniteNumber(options.minutes, 30)));
  const bonusText = options.bonusText ?? '+5m per Sub';
  const wm = Boolean(options.previewWatermark);

  const safeDefaults = { mode, label, hours, minutes, bonusText };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(label)} — StreamCraft Timer</title>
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
    .timer-card {
      position: relative;
      width: min(610px, 92vw);
      padding: 18px 26px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--glow), 0 18px 44px rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .timer-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .mode-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--secondary);
    }
    .live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 10px var(--primary);
      animation: blink 1.5s ease-in-out infinite;
    }
    .bonus-chip {
      padding: 4px 11px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.06);
      font-size: 12px;
      font-weight: 700;
      color: var(--text);
    }
    .bonus-chip.hidden { display: none; }
    .timer-main {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 14px;
    }
    .digits {
      font-family: 'Cascadia Mono', 'Consolas', monospace;
      font-size: clamp(34px, 7vw, 58px);
      font-weight: 900;
      letter-spacing: 0.06em;
      color: var(--primary);
      text-shadow: var(--glow);
      line-height: 1;
      transition: transform 0.25s ease, filter 0.25s ease;
    }
    .digits.flash {
      transform: scale(1.06);
      filter: brightness(1.35);
    }
    .hotbar {
      display: flex;
      gap: 6px;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .timer-card:hover .hotbar { opacity: 1; }
    .ctl-btn {
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: rgba(0, 0, 0, 0.45);
      color: var(--text);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .ctl-btn:hover { border-color: var(--primary); color: var(--primary); }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
  </style>
</head>
<body>
  <div class="timer-card">
    <div class="timer-top">
      <div class="mode-pill">
        <span class="live-dot" id="state-dot"></span>
        <span id="timer-label">${escapeHtml(label)}</span>
      </div>
      <div class="bonus-chip ${bonusText ? '' : 'hidden'}" id="bonus-chip">${escapeHtml(bonusText)}</div>
    </div>
    <div class="timer-main">
      <div class="digits" id="timer-digits">02:30:00</div>
      <div class="hotbar">
        <button type="button" class="ctl-btn" id="btn-toggle">Pause</button>
        <button type="button" class="ctl-btn" id="btn-add5">+5m</button>
      </div>
    </div>
  </div>
  ${getWatermarkHtml(wm)}
  <script>
    (function initSubathonTimer() {
      const cfg = ${safeJsonForScript(safeDefaults)};
      const params = new URLSearchParams(window.location.search);

      const label = params.get('label') || cfg.label;
      const bonus = params.get('bonus') !== null ? params.get('bonus') : cfg.bonusText;
      const hParam = params.get('hours');
      const mParam = params.get('mins');
      const hours = hParam !== null && !Number.isNaN(Number(hParam)) ? Math.max(0, Number(hParam)) : cfg.hours;
      const mins = mParam !== null && !Number.isNaN(Number(mParam)) ? Math.max(0, Number(mParam)) : cfg.minutes;

      document.getElementById('timer-label').textContent = label;
      const chip = document.getElementById('bonus-chip');
      if (bonus && bonus.trim() !== '') {
        chip.textContent = bonus;
        chip.classList.remove('hidden');
      } else {
        chip.classList.add('hidden');
      }

      let remaining = Math.round(hours * 3600 + mins * 60);
      let paused = false;
      const digitsEl = document.getElementById('timer-digits');
      const toggleBtn = document.getElementById('btn-toggle');

      function render() {
        if (remaining <= 0) {
          digitsEl.textContent = '00:00:00';
          return;
        }
        const h = Math.floor(remaining / 3600);
        const m = Math.floor((remaining % 3600) / 60);
        const s = remaining % 60;
        digitsEl.textContent =
          String(h).padStart(2, '0') + ':' +
          String(m).padStart(2, '0') + ':' +
          String(s).padStart(2, '0');
      }

      render();
      setInterval(function () {
        if (!paused && remaining > 0) {
          remaining -= 1;
          render();
        }
      }, 1000);

      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        toggleBtn.textContent = paused ? 'Resume' : 'Pause';
      });

      document.getElementById('btn-add5').addEventListener('click', function () {
        remaining += 300;
        render();
        digitsEl.classList.add('flash');
        setTimeout(function () { digitsEl.classList.remove('flash'); }, 350);
      });
    })();
  <\/script>
</body>
</html>`;
}
