/**
 * Central storefront & product configuration for StreamCraft Studio.
 * Wired with live GitHub Pages, Payhip, and itch.io links.
 */
export const STUDIO_CONFIG = {
  brandName: 'StreamCraft Studio',
  taglineEn: 'Zero-lag animated OBS Browser Source widgets. Customize live, drop straight into OBS.',
  taglineEs: 'Widgets animados para OBS sin lag. Personaliza en vivo y arrastra directo a OBS.',
  version: '2.0.0',
  pricing: {
    freePrice: '0€',
    proBundlePrice: '19€',
    proBundleAnchorPrice: '39€',
    itchPriceUsd: '$19',
  },
  links: {
    payhipPro: 'https://payhip.com/b/7YU1j',
    itchPro: 'https://streamcraftstudio.itch.io/streamcraft-studio-animated-obs-browser-source-widgets',
    githubRepo: 'https://github.com/oscarinusz/streamcraft-studio',
    liveSiteUrl: 'https://oscarinusz.github.io/streamcraft-studio/',
    checkoutReady: true,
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
