# StreamCraft Studio — Registro de Misión v3.0 (Motor Autónomo 24/7)

**Objetivo:** Maximizar las vías de captación hacia tus cobros **PayPal** (`19€` en Payhip y `$19` en itch.io) funcionando **24/7 en la nube gratis** (GitHub Pages + GitHub Actions), con **0 % de carga permanente en tu PC** y **sin tareas manuales diarias**.

---

## Cambio Estratégico Día 2 (Red Multi-Nicho + Herramientas + Motor Cloud 24/7)
En lugar de esperar tráfico con una sola página y subir archivos manualmente cada día, el sistema ahora opera como una **red multi-herramienta y multi-nicho automatizada**:

1. **4 Herramientas Web Gratuitas de Alto Tráfico** (todas embudan al Pack Pro de Payhip/itch.io):
   - Estudio Live de **42 widgets OBS** (6 temas × 7 widgets + 6 CSS StreamElements).
   - **Generador de Paneles Twitch/Kick (`640×200` PNG + ZIP de 6 paneles)** en `tools/twitch-panel-generator.html`.
   - **Sintetizador de Sonidos de Alerta OBS (`.WAV` reales sin copyright)** en `tools/obs-alert-sound-generator.html`.
   - **Suite de 4 Calculadoras para Streamers** (Bitrate OBS, Twitch vs Kick vs YouTube, Subathon y Tarifas Sponsor) en `tools/stream-calculators.html`.
2. **Motor Programático Multi-Nicho (40 páginas activas + 24 en cola automática):**
   - 40 guías OBS con tabla técnica, JSON-LD (`SoftwareApplication` + `FAQPage`) y enlace directo al Estudio en `docs/niches/`.
   - 24 nichos adicionales en `data/expansion-queue.json` que se publican automáticamente (**2 nuevos al día**) sin intervención humana.
3. **Expansión Internacional (EN + ES + PT) + Descubrimiento IA:**
   - Hubs nativos en español (`docs/es/overlays-obs-gratis.html`) y portugués (`docs/pt/overlays-obs-gratis.html`).
   - `docs/sitemap.xml`, `docs/feed.xml` (RSS) y `docs/llms.txt` (para indexación en buscadores IA como ChatGPT Search y Perplexity).
4. **Motor Cloud 24/7 en GitHub Actions (`.github/workflows/autonomous-engine.yml`):**
   - Se ejecuta cada 6 horas en servidores de GitHub (0 € y 0 % CPU local), publica nuevas páginas de nicho, regenera `sitemap.xml`/`feed.xml`/`llms.txt`, verifica endpoints y actualiza `docs/status.json`.

---

## Único paso opcional recomendado (1 minuto, una sola vez)
- Dar de alta `https://oscarinusz.github.io/streamcraft-studio/sitemap.xml` en **Google Search Console** y **Bing Webmaster Tools** para acelerar el rastreo de las 30+ URLs sin esperar semanas al descubrimiento pasivo.
