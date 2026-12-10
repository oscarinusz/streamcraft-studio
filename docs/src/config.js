/**
 * Central storefront & product configuration for StreamCraft Studio.
 * Wired with live GitHub Pages, Payhip, itch.io, pure-hex IndexNow, 10 free tools, and GameForge Kit.
 */
export const STUDIO_CONFIG = {
  brandName: 'StreamCraft Studio',
  taglineEn: 'Zero-lag animated OBS Browser Source widgets & 10 free creator tools. Customize live, drop straight into OBS.',
  taglineEs: 'Widgets animados para OBS sin lag y 10 herramientas gratis para creadores. Personaliza en vivo y arrastra directo a OBS.',
  version: '5.0.0',
  indexNowKey: 'a4f8c2e19b7d4063851a2e9c7f0b3d64',
  pricing: {
    freePrice: '0€',
    proBundlePrice: '19€',
    proBundleAnchorPrice: '39€',
    itchPriceUsd: '$19',
  },
  links: {
    payhipPro: 'https://payhip.com/b/7YU1j',
    itchPro: 'https://streamcraftstudio.itch.io/streamcraft-studio-animated-obs-browser-source-widgets',
    gameforgePayhip: 'https://payhip.com/b/ZMULl',
    gameforgeItch: 'https://streamcraftstudio.itch.io/gameforge-kit-sfx-ui-pack',
    githubRepo: 'https://github.com/oscarinusz/streamcraft-studio',
    liveSiteUrl: 'https://oscarinusz.github.io/streamcraft-studio/',
    checkoutReady: true,
  },
  toolsUrls: {
    hub: './tools/index.html',
    panelGenerator: './tools/twitch-panel-generator.html',
    soundGenerator: './tools/obs-alert-sound-generator.html',
    calculators: './tools/stream-calculators.html',
    scheduleMaker: './tools/stream-schedule-maker.html',
    streamDeckIcons: './tools/stream-deck-icon-maker.html',
    thumbnailFrame: './tools/youtube-thumbnail-frame-maker.html',
    discordBanner: './tools/discord-server-banner-maker.html',
    commandGenerator: './tools/twitch-command-generator.html',
    titleTagGenerator: './tools/youtube-title-tag-generator.html',
    gameforgeHub: './gameforge/index.html',
    nichesHub: './niches/index.html',
    esHub: './es/overlays-obs-gratis.html',
    ptHub: './pt/overlays-obs-gratis.html',
    frHub: './fr/overlays-obs-gratuits.html',
    deHub: './de/kostenlose-obs-overlays.html',
  },
  affiliates: {
    enabled: false,
    beehiivUrl: '',
    shopifyUrl: '',
  },
  counts: {
    themesTotal: 6,
    freeThemes: 1,
    proThemes: 5,
    widgetsPerTheme: 7,
    totalFilesInPro: 42,
    cssThemesInPro: 6,
    totalBroadcastFilesInPro: 48,
  },
};
