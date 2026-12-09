import { STUDIO_CONFIG } from './config.js';
import { THEMES, getThemeById } from './themes.js';
import { WIDGETS, generateStreamElementsCss, generateWidgetHtml, getWidgetById } from './widgets/index.js';

const I18N = {
  en: {
    navStudio: 'Live Studio',
    navTools: 'Free Tools',
    navNiches: 'Niche Setups',
    navPricing: 'Pricing',
    navSetup: 'OBS Setup',
    navFaq: 'FAQ',
    navUnlock: `Get Pro — ${STUDIO_CONFIG.pricing.proBundlePrice}`,
    heroBadge: '6 Themes • 7 Widget Types • 42 OBS .HTML Files + 6 StreamElements CSS',
    heroTitle: 'Animated OBS Widgets You Customize Live & Own Forever',
    heroSub:
      'No monthly SaaS subscriptions, no cloud outages, and zero OBS plugins. Tweak your Starting Soon screens, Subathon Timers, Goal Bars, Live Tickers, Social Rotators, Chat Boxes, and Webcam Frames right below — then drop the standalone .html file straight into OBS.',
    heroCtaPrimary: 'Launch Live Customizer',
    heroCtaSecondary: 'Compare Free vs. Pro (48 Files)',
    statThemes: 'Curated Themes',
    statFiles: 'OBS HTML + CSS Files',
    statCloud: 'Cloud Dependency',
    statFps: 'Smooth CSS/Canvas',
    studioTitle: 'Interactive Live Studio',
    studioSub:
      'Test any of the 7 widgets across all 6 themes live at 60fps. Download Minimal Glass free, or unlock the full 48-file Pro Suite.',
    labelChooseWidget: '1. Choose OBS Widget (7 Types)',
    labelChooseTheme: '2. Choose Visual Theme (6 Themes)',
    labelCustomize: '3. Customize Text & Settings',
    backdropLabel: 'Backdrop:',
    bgDark: 'Dark',
    bgChecker: 'Transparent Grid',
    btnCopySteps: 'Copy OBS Setup Steps',
    btnCopyCss: 'Copy StreamElements CSS (Free)',
    btnDownloadFree: 'Download OBS Widget (.html) — Free',
    btnUnlockPro: `Unlock All 6 Pro Themes (${STUDIO_CONFIG.pricing.proBundlePrice})`,
    pricingTitle: 'One-Time Pricing. Yours Forever.',
    pricingSub:
      'Start free with Minimal Glass or grab the complete 48-file studio suite via instant PayPal checkout.',
    tierFreeName: 'Free Starter',
    tierFreeDesc: 'Full Minimal Glass theme across all 7 OBS widgets.',
    fFree1: '7 standalone OBS .html widgets (no watermark)',
    fFree2: 'Live browser customizer access',
    fFree3: 'URL parameter overrides (?title=, ?current=)',
    fFree4: 'Personal & stream broadcast use',
    btnStartFree: 'Customize & Download Free',
    tierProName: 'Pro All-Access Suite (Payhip)',
    tierProDesc: 'Every theme, every widget, StreamElements CSS, commercial license & lifetime updates.',
    mostPopular: 'INSTANT PAYPAL • SAVE 50%',
    fPro1: 'All 6 themes × 7 widgets (42 .html files)',
    fPro2: '6 StreamElements / Streamlabs Chat CSS themes',
    fPro3: 'Commercial license for client & agency setups',
    fPro4: 'Instant ZIP download via PayPal or Card',
    btnBuyPro: `Unlock Pro Suite — ${STUDIO_CONFIG.pricing.proBundlePrice} (Payhip)`,
    tierItchName: 'itch.io Creator Bundle',
    tierItchDesc: 'Same full 48-file Pro Suite + Free Minimal Glass demo directly on itch.io.',
    fItch1: '42 OBS HTML widgets + 6 Chat CSS files',
    fItch2: 'Includes Free Starter demo download',
    fItch3: 'Integrated itch.io library & update alerts',
    fItch4: 'Fast PayPal & Card checkout',
    btnBuyItch: `Get on itch.io — ${STUDIO_CONFIG.pricing.itchPriceUsd}`,
    setupTitle: '30-Second OBS Studio Setup',
    setupSub: 'Works on OBS Studio, Streamlabs Desktop, Twitch, YouTube, Kick, and offline recordings.',
    s1Title: 'Customize & Save .HTML',
    s1Desc:
      'Configure your titles, timer, goals, ticker, or handles in the Live Studio above and save the self-contained .html file anywhere on your PC.',
    s2Title: 'Add OBS Browser Source',
    s2Desc:
      'In OBS Studio, click + under Sources → Browser → tick "Local file" and select your downloaded .html file.',
    s3Title: 'Set Size & Go Live',
    s3Desc:
      'Enter the recommended width & height (e.g. 1920×1080 for Scenes or 800×160 for Goal Bar). Transparency works automatically!',
    faqTitle: 'Frequently Asked Questions',
    q1: 'Do I need an internet connection or third-party account to run these in OBS?',
    a1: 'No. Every widget is a single self-contained HTML file with inline CSS, SVGs, and JavaScript. Even if an external platform goes down, your overlays stay 100% rock solid.',
    q2: 'Can I update numbers or text without re-downloading?',
    a2: 'Yes! Every widget supports clean URL query parameters (for example ?current=410&target=500 on the Goal Bar or ?hours=2&mins=30 on the Subathon Timer).',
    q3: 'How do I pay and receive the Pro Suite?',
    a3: 'Checkout runs safely via Payhip and itch.io supporting instant PayPal and card payments. Right after payment, you receive the full ZIP archive containing all 42 HTML widgets, 6 StreamElements CSS themes, and commercial license.',
    q4: 'Will this slow down my PC or drop frames while gaming?',
    a4: 'Widgets run GPU-accelerated CSS transforms and lightweight 2D canvas particles inside OBS Browser Source with negligible CPU impact.',
    footerGuides: 'Free OBS Guides:',
    footerNote: 'Built for creators — zero subscriptions, 100% local OBS widgets.',
    backTop: 'Back to Studio ↑',
    modalBadge: 'StreamCraft Pro All-Access Suite',
    modalTitle: `Unlock All 6 Themes (42 OBS Widgets + 6 CSS) — ${STUDIO_CONFIG.pricing.proBundlePrice}`,
    modalDesc:
      'Instant ZIP download with Minimal Glass, Cyberpunk Neon, Cozy Lofi Café, Obsidian RPG, Retro CRT Arcade, and Tactical Esports — across all 7 widget types + StreamElements CSS + commercial license.',
    mItem1: '42 standalone .html files (clean, zero watermark) organized by theme',
    mItem2: '6 matching StreamElements / Streamlabs Chat CSS stylesheets',
    mItem3: 'Commercial use license + instant PayPal checkout via Payhip or itch.io',
    copiedMsg: 'Copied to clipboard!',
    downloadedMsg: 'Downloaded standalone OBS widget:',
    checkoutPayhip: `Buy Instant Download — ${STUDIO_CONFIG.pricing.proBundlePrice} (Payhip • PayPal)`,
    checkoutItch: `Get on itch.io — ${STUDIO_CONFIG.pricing.itchPriceUsd} (PayPal)`,
  },
  es: {
    navStudio: 'Estudio en Vivo',
    navTools: 'Herramientas Gratis',
    navNiches: 'Por Juego / Nicho',
    navPricing: 'Precios',
    navSetup: 'Guía OBS',
    navFaq: 'Preguntas',
    navUnlock: `Conseguir Pro — ${STUDIO_CONFIG.pricing.proBundlePrice}`,
    heroBadge: '6 Temas • 7 Widgets • 42 Archivos OBS .HTML + 6 CSS StreamElements',
    heroTitle: 'Widgets Animados para OBS que Personalizas en Vivo y Son Tuyos Para Siempre',
    heroSub:
      'Sin cuotas mensuales ni caídas en la nube. Ajusta pantallas de Inicio, temporizador Subathon, barras de objetivos, tickers, redes, chat y marcos de cámara abajo y arrastra el .html directo a OBS.',
    heroCtaPrimary: 'Abrir Personalizador en Vivo',
    heroCtaSecondary: 'Comparar Gratis vs. Pro (48 Archivos)',
    statThemes: 'Temas Cuidados',
    statFiles: 'Archivos OBS HTML + CSS',
    statCloud: 'Dependencia Cloud',
    statFps: 'Fluidez CSS/Canvas',
    studioTitle: 'Estudio Interactivo en Vivo',
    studioSub:
      'Prueba los 7 widgets en los 6 temas a 60fps. Descarga Minimal Glass gratis o desbloquea los 48 archivos de la Suite Pro.',
    labelChooseWidget: '1. Elige el Widget OBS (7 Tipos)',
    labelChooseTheme: '2. Elige el Tema Visual (6 Temas)',
    labelCustomize: '3. Personaliza Textos y Opciones',
    backdropLabel: 'Fondo:',
    bgDark: 'Oscuro',
    bgChecker: 'Rejilla Transparente',
    btnCopySteps: 'Copiar Pasos para OBS',
    btnCopyCss: 'Copiar CSS StreamElements (Gratis)',
    btnDownloadFree: 'Descargar Widget OBS (.html) — Gratis',
    btnUnlockPro: `Desbloquear los 6 Temas Pro (${STUDIO_CONFIG.pricing.proBundlePrice})`,
    pricingTitle: 'Pago Único. Tuyo Para Siempre.',
    pricingSub:
      'Empieza gratis con Minimal Glass o llévate el pack completo de 48 archivos con pago instantáneo por PayPal.',
    tierFreeName: 'Starter Gratis',
    tierFreeDesc: 'Tema Minimal Glass completo en los 7 tipos de widgets OBS.',
    fFree1: '7 widgets .html independientes para OBS (sin marca)',
    fFree2: 'Acceso al personalizador web en vivo',
    fFree3: 'Parámetros por URL (?title=, ?current=)',
    fFree4: 'Uso personal y en directo',
    btnStartFree: 'Personalizar y Descargar Gratis',
    tierProName: 'Suite Pro Completa (Payhip)',
    tierProDesc: 'Todos los temas, widgets, CSS de StreamElements, licencia comercial y actualizaciones.',
    mostPopular: 'PAYPAL INSTANTÁNEO • -50%',
    fPro1: 'Los 6 temas × 7 widgets (42 archivos .html)',
    fPro2: '6 temas CSS para Chat de StreamElements / Streamlabs',
    fPro3: 'Licencia comercial para clientes y agencias',
    fPro4: 'Descarga ZIP inmediata por PayPal o tarjeta',
    btnBuyPro: `Desbloquear Suite Pro — ${STUDIO_CONFIG.pricing.proBundlePrice} (Payhip)`,
    tierItchName: 'Bundle Creador en itch.io',
    tierItchDesc: 'Misma Suite Pro de 48 archivos + demo gratis Minimal Glass en itch.io.',
    fItch1: '42 widgets HTML OBS + 6 hojas CSS de Chat',
    fItch2: 'Incluye descarga demo Starter gratuita',
    fItch3: 'Biblioteca itch.io con avisos de actualización',
    fItch4: 'Pago rápido con PayPal y tarjeta',
    btnBuyItch: `Conseguir en itch.io — ${STUDIO_CONFIG.pricing.itchPriceUsd}`,
    setupTitle: 'Instalación en OBS en 30 Segundos',
    setupSub: 'Compatible con OBS Studio, Streamlabs, Twitch, YouTube, Kick y grabaciones locales.',
    s1Title: 'Personaliza y Guarda el .HTML',
    s1Desc:
      'Configura títulos, reloj, metas, ticker o redes arriba y guarda el archivo .html autónomo en tu ordenador.',
    s2Title: 'Añade Fuente Navegador en OBS',
    s2Desc:
      'En OBS Studio pulsa + en Fuentes → Navegador → marca "Archivo local" y selecciona tu archivo .html.',
    s3Title: 'Ajusta el Tamaño y Emite',
    s3Desc:
      'Introduce el ancho y alto recomendados (p. ej. 1920×1080 en Escenas o 800×160 en Barra). ¡La transparencia es automática!',
    faqTitle: 'Preguntas Frecuentes',
    q1: '¿Necesito internet o cuenta externa para usar los widgets en OBS?',
    a1: 'No. Cada widget es un único archivo HTML autónomo con CSS, SVG y JS integrados. Aunque falle cualquier servicio externo, tus overlays nunca dejan de funcionar.',
    q2: '¿Puedo cambiar números o textos sin volver a descargar?',
    a2: '¡Sí! Cada widget admite parámetros en la URL (por ejemplo ?current=410&target=500 en la barra de meta o ?hours=2&mins=30 en el Subathon Timer).',
    q3: '¿Cómo pago y recibo la Suite Pro?',
    a3: 'El pago se procesa de forma segura mediante Payhip e itch.io con PayPal o tarjeta. Nada más pagar descargas el ZIP con los 42 widgets HTML, 6 temas CSS y la licencia.',
    q4: '¿Consume recursos o baja FPS jugando?',
    a4: 'Usan animaciones aceleradas por GPU y partículas Canvas ligeras dentro de OBS con un impacto mínimo en CPU.',
    footerGuides: 'Guías Gratis OBS:',
    footerNote: 'Creado para streamers — cero suscripciones, widgets 100% locales.',
    backTop: 'Volver al Estudio ↑',
    modalBadge: 'StreamCraft Suite Pro Completa',
    modalTitle: `Desbloquear los 6 Temas (42 Widgets + 6 CSS) — ${STUDIO_CONFIG.pricing.proBundlePrice}`,
    modalDesc:
      'Descarga ZIP inmediata con Minimal Glass, Cyberpunk Neon, Cozy Lofi Café, Obsidian RPG, Retro CRT Arcade y Tactical Esports en los 7 widgets + CSS StreamElements + licencia comercial.',
    mItem1: '42 archivos .html autónomos (limpios, sin marca de agua) por tema',
    mItem2: '6 hojas CSS coordinadas para Chat en StreamElements / Streamlabs',
    mItem3: 'Licencia comercial + pago inmediato por PayPal en Payhip o itch.io',
    copiedMsg: '¡Copiado al portapapeles!',
    downloadedMsg: 'Widget OBS descargado:',
    checkoutPayhip: `Comprar Descarga Directa — ${STUDIO_CONFIG.pricing.proBundlePrice} (Payhip • PayPal)`,
    checkoutItch: `Conseguir en itch.io — ${STUDIO_CONFIG.pricing.itchPriceUsd} (PayPal)`,
  },
};

const state = {
  lang: 'en',
  widgetId: 'scene-screen',
  themeId: 'minimal-glass',
  backdrop: 'dark',
  options: {
    'scene-screen': {
      mode: 'Starting Soon',
      channelName: 'STREAMCRAFT',
      title: 'STARTING SOON',
      subtitle: 'Grab a drink, say hi in chat — going live shortly',
      minutes: 5,
      showTimer: true,
    },
    'goal-bar': {
      label: 'Follower Goal',
      current: 340,
      target: 500,
      unit: 'Followers',
    },
    'social-rotator': {
      intervalSec: 4,
      twitch: 'twitch.tv/streamcraft',
      youtube: '@StreamCraftStudio',
      x: '@streamcraft',
      discord: 'discord.gg/stream',
      tiktok: '@streamcraft',
      instagram: '@streamcraft.tv',
    },
    'webcam-frame': {
      channelName: 'STREAMCRAFT',
      tagline: 'LIVE BROADCAST',
      ratio: '16:9',
      showLiveBadge: true,
    },
    'subathon-timer': {
      mode: 'Subathon',
      label: 'SUBATHON TIMER',
      hours: 2,
      minutes: 30,
      bonusText: '+5m per Sub',
    },
    'live-ticker': {
      badgeText: 'LIVE FEED',
      messages: 'New YouTube video every Friday | Join Discord for community nights | Use !socials in chat',
      speedSec: 22,
    },
    'chat-box-theme': {
      channelName: 'STREAMCRAFT',
      speedSec: 2.8,
    },
  },
};

function applyUrlDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  if (langParam === 'es' || langParam === 'en') state.lang = langParam;
  const w = params.get('widget');
  const th = params.get('theme');
  if (w && WIDGETS.some((item) => item.id === w)) state.widgetId = w;
  if (th && THEMES.some((item) => item.id === th)) state.themeId = th;
  if (params.get('view') === 'studio') {
    document.body.classList.add('studio-focus');
  }
}

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.en[key] ?? key;
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  renderSelectors();
  renderDynamicFields();
  renderActionButtons();
}

function getWidgetOptionsForGenerator(forDownload = false) {
  const raw = state.options[state.widgetId];
  const theme = getThemeById(state.themeId);
  const previewWatermark = !forDownload && theme.tier === 'pro';

  if (state.widgetId !== 'social-rotator') {
    return { ...raw, previewWatermark };
  }
  const items = ['twitch', 'youtube', 'x', 'discord', 'tiktok', 'instagram']
    .filter((plat) => raw[plat] && raw[plat].trim() !== '')
    .map((plat) => ({ platform: plat, handle: raw[plat].trim() }));
  return { intervalSec: raw.intervalSec, items, previewWatermark };
}

function updatePreview() {
  const widget = getWidgetById(state.widgetId);
  const theme = getThemeById(state.themeId);
  const html = generateWidgetHtml(state.widgetId, state.themeId, getWidgetOptionsForGenerator(false));

  const iframe = document.getElementById('preview-frame');
  iframe.srcdoc = html;

  const badge = document.getElementById('preview-badge');
  badge.textContent = theme.tier === 'free' ? (state.lang === 'es' ? 'GRATIS' : 'FREE') : 'PRO';
  badge.className = `tier-badge ${theme.tier === 'pro' ? 'pro' : ''}`;

  const widgetName = state.lang === 'es' ? widget.nameEs : widget.nameEn;
  document.getElementById('preview-title').textContent = `${widgetName} — ${theme.name}`;
  document.getElementById('preview-size').textContent = widget.recommendedSize;
}

function renderSelectors() {
  const widgetHost = document.getElementById('widget-selector');
  widgetHost.innerHTML = '';
  WIDGETS.forEach((w) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `select-card ${state.widgetId === w.id ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="select-card-title">${state.lang === 'es' ? w.nameEs : w.nameEn}</span>
      <span class="select-card-sub">${w.recommendedSize}</span>
    `;
    btn.addEventListener('click', () => {
      state.widgetId = w.id;
      renderSelectors();
      renderDynamicFields();
      renderActionButtons();
      updatePreview();
    });
    widgetHost.appendChild(btn);
  });

  const themeHost = document.getElementById('theme-selector');
  themeHost.innerHTML = '';
  THEMES.forEach((th) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-btn ${state.themeId === th.id ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="theme-top">
        <span class="swatch" style="background: linear-gradient(135deg, ${th.primary}, ${th.secondary});"></span>
        <span class="tier-tag ${th.tier}">${th.tier === 'free' ? (state.lang === 'es' ? 'GRATIS' : 'FREE') : 'PRO'}</span>
      </div>
      <span class="theme-name">${th.name}</span>
    `;
    btn.addEventListener('click', () => {
      state.themeId = th.id;
      renderSelectors();
      renderActionButtons();
      updatePreview();
    });
    themeHost.appendChild(btn);
  });
}

function makeField(labelText, inputEl) {
  const wrap = document.createElement('div');
  wrap.className = 'field-group';
  const lbl = document.createElement('label');
  lbl.textContent = labelText;
  wrap.appendChild(lbl);
  wrap.appendChild(inputEl);
  return wrap;
}

function makeTextInput(value, onInput) {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value ?? '';
  input.addEventListener('input', () => {
    onInput(input.value);
    updatePreview();
  });
  return input;
}

function makeNumberInput(value, min, max, onInput, step = 1) {
  const input = document.createElement('input');
  input.type = 'number';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value ?? min);
  input.addEventListener('input', () => {
    const n = Number(input.value);
    if (!Number.isNaN(n)) {
      onInput(n);
      updatePreview();
    }
  });
  return input;
}

function renderDynamicFields() {
  const host = document.getElementById('dynamic-fields');
  host.innerHTML = '';
  const opts = state.options[state.widgetId];
  const es = state.lang === 'es';

  if (state.widgetId === 'scene-screen') {
    const select = document.createElement('select');
    ['Starting Soon', 'Be Right Back', 'Intermission', 'Stream Ending'].forEach((m) => {
      const op = document.createElement('option');
      op.value = m;
      op.textContent = m;
      if (opts.mode === m) op.selected = true;
      select.appendChild(op);
    });
    select.addEventListener('change', () => {
      opts.mode = select.value;
      opts.title = select.value.toUpperCase();
      renderDynamicFields();
      updatePreview();
    });
    host.appendChild(makeField(es ? 'Modo de escena' : 'Scene Mode', select));
    host.appendChild(makeField(es ? 'Nombre del canal' : 'Channel Name', makeTextInput(opts.channelName, (v) => { opts.channelName = v; })));
    host.appendChild(makeField(es ? 'Título principal' : 'Main Title', makeTextInput(opts.title, (v) => { opts.title = v; })));
    host.appendChild(makeField(es ? 'Subtítulo' : 'Subtitle', makeTextInput(opts.subtitle, (v) => { opts.subtitle = v; })));

    const row = document.createElement('div');
    row.className = 'field-row';
    row.appendChild(makeField(es ? 'Minutos' : 'Countdown (mins)', makeNumberInput(opts.minutes, 0, 180, (v) => { opts.minutes = v; })));
    const checkWrap = document.createElement('label');
    checkWrap.className = 'check-row';
    checkWrap.style.marginTop = '24px';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = opts.showTimer;
    cb.addEventListener('change', () => {
      opts.showTimer = cb.checked;
      updatePreview();
    });
    checkWrap.appendChild(cb);
    checkWrap.appendChild(document.createTextNode(es ? 'Mostrar reloj' : 'Show Timer'));
    row.appendChild(checkWrap);
    host.appendChild(row);
  } else if (state.widgetId === 'goal-bar') {
    host.appendChild(makeField(es ? 'Título de meta' : 'Goal Label', makeTextInput(opts.label, (v) => { opts.label = v; })));
    const row = document.createElement('div');
    row.className = 'field-row';
    row.appendChild(makeField(es ? 'Actual' : 'Current', makeNumberInput(opts.current, 0, 1000000, (v) => { opts.current = v; })));
    row.appendChild(makeField(es ? 'Objetivo' : 'Target', makeNumberInput(opts.target, 1, 1000000, (v) => { opts.target = v; })));
    host.appendChild(row);
    host.appendChild(makeField(es ? 'Unidad (ej. Subs, Followers, €)' : 'Unit (e.g. Followers, Subs, €)', makeTextInput(opts.unit, (v) => { opts.unit = v; })));
  } else if (state.widgetId === 'social-rotator') {
    host.appendChild(makeField(es ? 'Segundos por red' : 'Interval (seconds)', makeNumberInput(opts.intervalSec, 2, 60, (v) => { opts.intervalSec = v; })));
    ['twitch', 'youtube', 'x', 'discord', 'tiktok', 'instagram'].forEach((plat) => {
      host.appendChild(makeField(plat.toUpperCase(), makeTextInput(opts[plat], (v) => { opts[plat] = v; })));
    });
  } else if (state.widgetId === 'webcam-frame') {
    host.appendChild(makeField(es ? 'Nombre del canal' : 'Channel Name', makeTextInput(opts.channelName, (v) => { opts.channelName = v; })));
    host.appendChild(makeField(es ? 'Subtítulo de placa' : 'Nameplate Tagline', makeTextInput(opts.tagline, (v) => { opts.tagline = v; })));
    const ratioSelect = document.createElement('select');
    ['16:9', '4:3'].forEach((r) => {
      const op = document.createElement('option');
      op.value = r;
      op.textContent = r;
      if (opts.ratio === r) op.selected = true;
      ratioSelect.appendChild(op);
    });
    ratioSelect.addEventListener('change', () => {
      opts.ratio = ratioSelect.value;
      updatePreview();
    });
    host.appendChild(makeField(es ? 'Relación de aspecto' : 'Aspect Ratio', ratioSelect));

    const checkWrap = document.createElement('label');
    checkWrap.className = 'check-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = opts.showLiveBadge;
    cb.addEventListener('change', () => {
      opts.showLiveBadge = cb.checked;
      updatePreview();
    });
    checkWrap.appendChild(cb);
    checkWrap.appendChild(document.createTextNode(es ? 'Mostrar indicador LIVE' : 'Show LIVE badge'));
    host.appendChild(checkWrap);
  } else if (state.widgetId === 'subathon-timer') {
    const select = document.createElement('select');
    ['Subathon', 'Pomodoro', 'Countdown'].forEach((m) => {
      const op = document.createElement('option');
      op.value = m;
      op.textContent = m;
      if (opts.mode === m) op.selected = true;
      select.appendChild(op);
    });
    select.addEventListener('change', () => {
      opts.mode = select.value;
      opts.label = select.value === 'Pomodoro' ? 'FOCUS SESSION' : select.value === 'Countdown' ? 'STREAM COUNTDOWN' : 'SUBATHON TIMER';
      renderDynamicFields();
      updatePreview();
    });
    host.appendChild(makeField(es ? 'Modo del reloj' : 'Timer Mode', select));
    host.appendChild(makeField(es ? 'Etiqueta superior' : 'Header Label', makeTextInput(opts.label, (v) => { opts.label = v; })));
    const row = document.createElement('div');
    row.className = 'field-row';
    row.appendChild(makeField(es ? 'Horas' : 'Hours', makeNumberInput(opts.hours, 0, 999, (v) => { opts.hours = v; })));
    row.appendChild(makeField(es ? 'Minutos' : 'Minutes', makeNumberInput(opts.minutes, 0, 59, (v) => { opts.minutes = v; })));
    host.appendChild(row);
    host.appendChild(makeField(es ? 'Texto bonus (opcional)' : 'Bonus Chip (optional)', makeTextInput(opts.bonusText, (v) => { opts.bonusText = v; })));
  } else if (state.widgetId === 'live-ticker') {
    host.appendChild(makeField(es ? 'Etiqueta izquierda' : 'Left Badge', makeTextInput(opts.badgeText, (v) => { opts.badgeText = v; })));
    host.appendChild(makeField(es ? 'Mensajes separados por |' : 'Messages (separated by |)', makeTextInput(opts.messages, (v) => { opts.messages = v; })));
    host.appendChild(makeField(es ? 'Duración ciclo (segundos)' : 'Scroll Cycle (seconds)', makeNumberInput(opts.speedSec, 8, 90, (v) => { opts.speedSec = v; })));
  } else if (state.widgetId === 'chat-box-theme') {
    host.appendChild(makeField(es ? 'Nombre del canal' : 'Channel Name', makeTextInput(opts.channelName, (v) => { opts.channelName = v; })));
    host.appendChild(makeField(es ? 'Velocidad mensajes (seg)' : 'Message Interval (sec)', makeNumberInput(opts.speedSec, 1.5, 10, (v) => { opts.speedSec = v; }, 0.5)));
  }
}

function downloadCurrentFreeWidget() {
  const html = generateWidgetHtml(state.widgetId, state.themeId, getWidgetOptionsForGenerator(true));
  const filename = `${state.themeId}-${state.widgetId}.html`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setFeedback(`${t('downloadedMsg')} ${filename}`);
}

function setFeedback(msg) {
  document.getElementById('studio-feedback').textContent = msg;
}

function renderActionButtons() {
  const wrap = document.getElementById('action-primary-wrap');
  wrap.innerHTML = '';
  const theme = getThemeById(state.themeId);

  if (theme.tier === 'free') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary';
    btn.textContent = t('btnDownloadFree');
    btn.addEventListener('click', downloadCurrentFreeWidget);
    wrap.appendChild(btn);

    if (state.widgetId === 'chat-box-theme') {
      const cssBtn = document.createElement('button');
      cssBtn.type = 'button';
      cssBtn.className = 'btn btn-secondary';
      cssBtn.textContent = t('btnCopyCss');
      cssBtn.addEventListener('click', async () => {
        const cssText = generateStreamElementsCss(theme);
        try {
          await navigator.clipboard.writeText(cssText);
          setFeedback(t('copiedMsg'));
        } catch {
          setFeedback('StreamElements CSS ready in Free Starter ZIP.');
        }
      });
      wrap.appendChild(cssBtn);
    }
  } else {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-pro';
    btn.textContent = t('btnUnlockPro');
    btn.addEventListener('click', openProModal);
    wrap.appendChild(btn);
  }
}

function openProModal() {
  const modal = document.getElementById('pro-modal');
  const linksWrap = document.getElementById('modal-checkout-links');
  const noteEl = document.getElementById('modal-status-note');

  linksWrap.innerHTML = '';

  const payhipBtn = document.createElement('a');
  payhipBtn.className = 'btn btn-primary';
  payhipBtn.textContent = t('checkoutPayhip');
  payhipBtn.href = STUDIO_CONFIG.links.payhipPro;
  payhipBtn.target = '_blank';
  payhipBtn.rel = 'noopener noreferrer';

  const itchBtn = document.createElement('a');
  itchBtn.className = 'btn btn-secondary';
  itchBtn.textContent = t('checkoutItch');
  itchBtn.href = STUDIO_CONFIG.links.itchPro;
  itchBtn.target = '_blank';
  itchBtn.rel = 'noopener noreferrer';

  linksWrap.appendChild(payhipBtn);
  linksWrap.appendChild(itchBtn);
  noteEl.textContent = '';
  modal.classList.remove('hidden');
}

function closeProModal() {
  document.getElementById('pro-modal').classList.add('hidden');
}

function initEventHandlers() {
  document.getElementById('lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'es' : 'en';
    applyTranslations();
    updatePreview();
  });

  const stageWrap = document.getElementById('stage-frame-wrap');
  const darkBtn = document.getElementById('bg-dark-btn');
  const checkerBtn = document.getElementById('bg-checker-btn');

  darkBtn.addEventListener('click', () => {
    stageWrap.className = 'stage-frame-wrap backdrop-dark';
    darkBtn.classList.add('active');
    checkerBtn.classList.remove('active');
  });

  checkerBtn.addEventListener('click', () => {
    stageWrap.className = 'stage-frame-wrap backdrop-checker';
    checkerBtn.classList.add('active');
    darkBtn.classList.remove('active');
  });

  document.getElementById('copy-obs-btn').addEventListener('click', async () => {
    const widget = getWidgetById(state.widgetId);
    const steps =
      state.lang === 'es'
        ? `OBS Studio: Fuentes -> + -> Navegador -> Archivo local -> selecciona ${state.themeId}-${widget.id}.html -> Tamaño recomendado: ${widget.recommendedSize}`
        : `OBS Studio: Sources -> + -> Browser -> Check "Local file" -> select ${state.themeId}-${widget.id}.html -> Recommended size: ${widget.recommendedSize}`;
    try {
      await navigator.clipboard.writeText(steps);
      setFeedback(t('copiedMsg'));
    } catch {
      setFeedback(steps);
    }
  });

  document.getElementById('close-modal-btn').addEventListener('click', closeProModal);
  document.getElementById('pro-modal').addEventListener('click', (e) => {
    if (e.target.id === 'pro-modal') closeProModal();
  });
}

applyUrlDeepLink();
applyTranslations();
initEventHandlers();
updatePreview();
