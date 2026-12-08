# StreamCraft Studio — Zero-Lag Animated OBS Browser Source Widgets

![StreamCraft Studio Animated Showcase](./docs/assets/preview-animated-showcase.gif)

**Customize 7 animated OBS Browser Source widgets live in your browser and export standalone `.html` files — 100% local, zero cloud lag, zero monthly subscriptions.**

- **Live Web Customizer (Free Starter Download):** https://oscarinusz.github.io/streamcraft-studio/
- **Pro All-Access Suite (42 OBS HTML Widgets + 6 StreamElements Chat CSS — 19€ via PayPal):** https://payhip.com/b/7YU1j
- **itch.io Page (Free Demo + Pro Bundle):** https://streamcraftstudio.itch.io/streamcraft-studio-animated-obs-browser-source-widgets

---

## Why StreamCraft Studio?
Most stream overlay tools lock your scenes behind monthly SaaS subscriptions or external servers that lag when traffic spikes. Every **StreamCraft Studio** widget is a **100% self-contained `.html` file** (inline CSS, inline SVGs, lightweight Canvas/JS, zero external CDN dependencies) that runs directly inside **OBS Studio** or **Streamlabs Desktop** as a *Local file* Browser Source.

![6 Complete Animated OBS Themes](./docs/assets/shot-1-themes-grid.png)

## Included Widget Types (7)
1. **Animated Scene Screen** (`1920 × 1080`) — *Starting Soon*, *Be Right Back*, *Intermission*, *Stream Ending* with live countdown timer & animated particle canvas.
2. **Shimmer Goal Bar** (`800 × 160`) — Transparent follower/sub/milestone tracker with celebration pulse when hitting 100%.
3. **Subathon & Pomodoro Timer** (`640 × 180`) — Transparent `HH:MM:SS` clock with hover Pause / `+5m` controls.
4. **Glowing Webcam Frame** (`1280 × 720` / `960 × 720`) — Transparent-center animated gradient border, pulsing `LIVE` pill, and custom nameplate (`16:9` & `4:3`).
5. **Social Handle Rotator** (`520 × 110`) — Smooth rotating card for Twitch, YouTube, X, Discord, TikTok & Instagram.
6. **Broadcast Live Ticker** (`1920 × 76`) — Continuous news/schedule marquee bar.
7. **Themed Chat Box + StreamElements CSS** (`480 × 620`) — Live animated chat widget + ready-to-paste Custom CSS for StreamElements & Streamlabs.

## 6 Curated Visual Themes
- **Minimal Glass** — **FREE** (customize & download right on the web studio)
- **Cyberpunk Neon** *(Pro)*
- **Cozy Lofi Café** *(Pro)*
- **Obsidian RPG** *(Pro)*
- **Retro CRT Arcade** *(Pro)*
- **Tactical Esports** *(Pro)*

## 30-Second OBS Studio Setup
1. Open the [Live Studio](https://oscarinusz.github.io/streamcraft-studio/), tweak your titles/timer/handles, and save your `.html` file (or unzip the Pro Pack).
2. In OBS Studio: **Sources → `+` → Browser → check `Local file` → Browse** and pick your `.html` widget.
3. Set the recommended Width × Height — transparent backgrounds work automatically.

### Dynamic URL Query Overrides
Even on local files, every widget supports query parameters (`?title=...`, `?current=420&target=500`, `?hours=2&mins=30`, `?ratio=4:3`, etc.).

---

## Local Development (Optional)
Requires Node.js 20+:
```bash
node scripts/build.mjs
node scripts/verify.mjs
```
To preview locally on Windows, double-click `PREVIEW_LOCAL.bat` (and `STOP_ALL.bat` to stop immediately with 0% CPU/RAM).
