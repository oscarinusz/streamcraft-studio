# StreamCraft Studio v3.0 — 24/7 Autonomous Creator Tools & Zero-Lag OBS Widget Network

![StreamCraft Studio Animated Showcase](./docs/assets/preview-animated-showcase.gif)

**A zero-cost, 100% client-side suite of free streamer tools, niche OBS setup guides, and 42 standalone animated OBS `.html` Browser Source widgets + 6 StreamElements Chat CSS packs — expanding automatically 24/7 via GitHub Actions.**

- **Live Web Studio & Free Tools Hub:** https://oscarinusz.github.io/streamcraft-studio/
- **Pro All-Access Suite (42 OBS HTML Widgets + 6 StreamElements Chat CSS — 19€ via PayPal):** https://payhip.com/b/7YU1j
- **itch.io Page (Free Demo + Pro Bundle):** https://streamcraftstudio.itch.io/streamcraft-studio-animated-obs-browser-source-widgets

---

## Free Interactive Browser Tools (Traffic Engines)
1. **[Live OBS HTML Widget Studio](https://oscarinusz.github.io/streamcraft-studio/#studio)** — Customize Starting Soon screens, Goal Bars, Subathon Timers, Webcam Frames, Social Rotators, Tickers & Chat Boxes at 60fps and export `.html`.
2. **[Twitch & Kick Panel Banner Maker](https://oscarinusz.github.io/streamcraft-studio/tools/twitch-panel-generator.html)** — Design `640×200` (2× Retina) About Me / Schedule / Donate / Discord panels in 6 themes and download PNGs or a 6-panel `.zip`.
3. **[OBS Alert Sound Synthesizer (.WAV)](https://oscarinusz.github.io/streamcraft-studio/tools/obs-alert-sound-generator.html)** — Synthesize royalty-free 44.1 kHz `.WAV` follower, sub, coin, raid, cyberpunk & 8-bit alerts right in your browser.
4. **[4-in-1 Streamer Calculators](https://oscarinusz.github.io/streamcraft-studio/tools/stream-calculators.html)** — OBS Bitrate & Encoder calculator, Twitch vs. Kick vs. YouTube earnings estimator, Subathon runtime planner & Sponsorship rate card.

## Multi-Niche & Multilingual Hubs
- **Game & Creator Niche OBS Guides:** https://oscarinusz.github.io/streamcraft-studio/niches/index.html (20+ niches, expanding automatically every day)
- **Español Hub:** https://oscarinusz.github.io/streamcraft-studio/es/overlays-obs-gratis.html
- **Português Hub:** https://oscarinusz.github.io/streamcraft-studio/pt/overlays-obs-gratis.html
- **AI Search & Syndication:** `sitemap.xml`, `feed.xml`, `llms.txt`, `status.json`

![6 Complete Animated OBS Themes](./docs/assets/shot-1-themes-grid.png)

## 24/7 Cloud Automation (0% Local PC CPU)
`.github/workflows/autonomous-engine.yml` runs automatically on GitHub's cloud every 6 hours:
- Publishes 2 new deeply structured niche OBS guides per day from `data/expansion-queue.json`
- Rebuilds `docs/`, `sitemap.xml`, `feed.xml`, and `llms.txt`
- Verifies all 42 widgets + inline tool scripts + checkout endpoint health into `docs/status.json`

## Local Build & Verification
Requires Node.js 20+:
```bash
node scripts/build.mjs
node scripts/verify.mjs
```
To preview locally on Windows, double-click `PREVIEW_LOCAL.bat` (and `STOP_ALL.bat` to stop immediately with 0% CPU/RAM).
