/**
 * External JSON Data Configuration (Cloudflare Pages / Remote Static Hosting)
 *
 * Loads site, gallery, quotes, and journal data from Cloudflare Pages so content
 * can be updated remotely without redeploying the main site.
 *
 * Endpoints:
 *   - `${DATA_BASE_URL}/site.json`
 *   - `${DATA_BASE_URL}/gallery.json`
 *   - `${DATA_BASE_URL}/quotes.json`
 *   - `${DATA_BASE_URL}/journal.json`
 */
const ENV_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_DATA_BASE_URL
    ? String(import.meta.env.VITE_DATA_BASE_URL).trim()
    : '';

export const DATA_BASE_URL = (ENV_BASE_URL || 'https://cld-nz3.pages.dev').replace(/\/+$/, '');

export const DATA_ENDPOINTS = {
  site: `${DATA_BASE_URL}/site.json`,
  gallery: `${DATA_BASE_URL}/gallery.json`,
  quotes: `${DATA_BASE_URL}/quotes.json`,
  journal: `${DATA_BASE_URL}/journal.json`,
};

const THEME_CACHE_KEY = 'portfolio_ui_theme_v1';

const DEFAULT_THEME = {
  background: '#080808',
  surface: '#0e0e0e',
  card: '#111111',
  text: '#f5f5f5',
  muted: '#a3a3a3',
  accent: '#ffffff',
  accentText: '#0a0a0a',
  border: 'rgba(255, 255, 255, 0.12)',
};

const FALLBACK_SITE_CONFIG = {
  theme: { ...DEFAULT_THEME },
  hero: {
    greeting: "Hello, I'm",
    firstName: 'Jahidul Islam',
    lastName: 'Jihad',
    roleLines: ['A Mariner by Profession,', 'A Photographer by Passion.'],
    tagline: 'Sailing through life, capturing its beauty...',
    portrait: 'https://i.ibb.co.com/HTzQfRQy/Picsart-26-11-14-22-21-08-763.jpg',
    portraitAlt: 'Jahidul Islam Jihad — Monochrome Portrait',
  },
  bio: {
    lead: "I'm a ",
    highlight: 'sailor at heart',
    rest: ', a photographer by passion, and a lifelong learner. Through my lens and words, I try to find beauty in the ordinary, peace in the chaos, and meaning in every moment.',
  },
  showMetrics: true,
  metrics: [
    { value: '08+', label: 'Countries\nVisited' },
    { value: '1K+', label: 'Moments\nCaptured' },
    { value: '∞', label: 'Stories\nTo Tell' },
  ],
  explore: {
    description: 'Explore collected reflections and stories written between watches at sea.',
    quoteButton: 'All Quotes',
    journalButton: 'Read Sea Journal & Essays',
  },
  connect: {
    heading: "Let's Connect",
    subtitle: "Have a thought? Let's talk.",
    socials: {
      youtube: 'https://youtube.com',
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      x: 'https://x.com',
    },
  },
  footerText: '© 2026 Jahidul Islam Jihad. All rights reserved.',
};

const FALLBACK_HOME_QUOTES = [
  {
    id: 'quote-1',
    theme: 'Horizons',
    text: 'Dream big,\nCapture more,\nLive deeper.',
    attribution: 'Jihad',
    signatureId: 'jihad-classic',
    context: 'Personal Manifesto',
  },
  {
    id: 'quote-2',
    theme: 'At Sea',
    text: 'The ocean teaches patience;\nthe shutter teaches presence.',
    attribution: 'J. I. Jihad',
    signatureId: 'jihad-monogram',
    context: 'Bay of Bengal Passage',
  },
  {
    id: 'quote-3',
    theme: 'Photography',
    text: 'Between distant ports,\nlight writes quiet stories\nin silver and shadow.',
    attribution: 'Jihad — Lens',
    signatureId: 'jihad-lens',
    context: 'Bridge Watch Notes',
  },
  {
    id: 'quote-4',
    theme: 'Solitude',
    text: 'Every horizon is an invitation\nto look once more\nwith beginner eyes.',
    attribution: 'Jahidul Islam',
    signatureId: 'jahidul-full',
    context: 'Port Said Anchorage',
  },
];

const FALLBACK_ALL_QUOTES = [
  ...FALLBACK_HOME_QUOTES,
  {
    id: 'quote-5',
    theme: 'At Sea',
    text: 'Out beyond the breakwater,\nnoise fades until only wind,\ncompass, and conscience remain.',
    attribution: 'Jihad',
    context: 'Midnight Watch · 02:00 LT',
  },
  {
    id: 'quote-6',
    theme: 'Photography',
    text: 'Monochrome strips away distraction\nso emotion and light\ncan speak without apology.',
    attribution: 'Jihad',
    context: 'Darkroom Notebook',
  },
  {
    id: 'quote-7',
    theme: 'Horizons',
    text: 'A ship is never truly anchored\nin the mind of a sailor\nwho carries the sea in his lens.',
    attribution: 'Jihad',
    context: 'Singapore Strait',
  },
  {
    id: 'quote-8',
    theme: 'Solitude',
    text: 'Find beauty in the ordinary,\npeace in the chaos,\nand meaning in every mile.',
    attribution: 'Jihad',
    context: 'Indian Ocean Crossing',
  },
];

const FALLBACK_GALLERY_PHOTOS = [
  {
    id: '0001',
    title: 'Quiet Gaze in Low Light',
    category: 'Portraits',
    src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    alt: 'Close portrait framed in soft contrast light',
    location: 'Chittagong Harbor',
    year: '2026',
    exif: '85mm · f/2.0 · 1/400s · ISO 200',
    story: 'An unhurried portrait study captured along the quiet side of town between departures.',
  },
  {
    id: '0002',
    title: 'Harbor Watch',
    category: 'Portraits',
    src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d',
    alt: 'Monochrome character portrait in natural side light',
    location: 'Port Said',
    year: '2026',
    exif: '50mm · f/2.2 · 1/500s · ISO 160',
    story: 'Strong directional afternoon light shaping shadow and expression near the berth.',
  },
  {
    id: '0003',
    title: 'Stillness Before Departure',
    category: 'Portraits',
    src: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce',
    alt: 'Minimal portrait study in monochrome tones',
    location: 'Colombo',
    year: '2026',
    exif: '85mm · f/2.8 · 1/320s · ISO 200',
    story: 'A calm pause away from the noise of crane lines and mooring ropes.',
  },
  {
    id: '0004',
    title: 'Petal Study in Silver',
    category: 'Solitude',
    src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946',
    alt: 'Minimal botanical close-up with crisp petal tones',
    location: 'Singapore Botanical Walk',
    year: '2026',
    exif: '50mm · f/2.8 · 1/640s · ISO 100',
    story: 'Delicate contrast found onshore after fourteen straight days of steel and open swell.',
  },
  {
    id: '0005',
    title: 'First Light Across the Swell',
    category: 'Seascapes',
    src: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8',
    alt: 'Wide horizon glowing under breaking morning clouds',
    location: 'Indian Ocean · 06°14′N 81°12′E',
    year: '2026',
    exif: '35mm · f/8.0 · 1/1000s · ISO 100',
    story: 'Dawn breaking through low cloud banks just before the morning watch handoff.',
  },
  {
    id: '0006',
    title: 'After the Squall',
    category: 'Solitude',
    src: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321',
    alt: 'Quiet floral silhouette photographed in overcast calm',
    location: 'Kochi',
    year: '2026',
    exif: '50mm · f/2.5 · 1/500s · ISO 200',
    story: 'Soft rain light lingering onshore during a brief coastal turnaround.',
  },
  {
    id: '0007',
    title: 'Geometry of Steel & Concrete',
    category: 'Architecture',
    src: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625',
    alt: 'Clean architectural lines rising against bright sky',
    location: 'Singapore Port District',
    year: '2026',
    exif: '28mm · f/9.0 · 1/400s · ISO 100',
    story: 'Shore-leave lines echoing the clean geometry of ships and harbor cranes.',
  },
  {
    id: '0008',
    title: 'Night Lights on Wet Asphalt',
    category: 'Architecture',
    src: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455',
    alt: 'Wide nocturnal urban street glowing in rain mist',
    location: 'Busan Terminal District',
    year: '2026',
    exif: '35mm · f/2.8 · 1/125s · ISO 800',
    story: 'Midnight ashore between cargo shifts, watching reflections stretch across wet pavement.',
  },
  {
    id: '0009',
    title: 'Anchorage in Mist',
    category: 'Voyages',
    src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e',
    alt: 'Still water reflection beneath distant mountain ridge',
    location: 'Fjord Approach',
    year: '2025',
    exif: '35mm · f/5.6 · 1/500s · ISO 100',
    story: 'Mirror water at anchor while morning fog lifted along the shoreline.',
  },
  {
    id: '0010',
    title: 'Ridge Above the Clouds',
    category: 'Horizons',
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
    alt: 'Wide monochrome mountain crest emerging above mist',
    location: 'Northern Coastline',
    year: '2025',
    exif: '28mm · f/8.0 · 1/800s · ISO 160',
    story: 'High stone ridges emerging above sea fog along the northern passage.',
  },
  {
    id: '0011',
    title: 'Logbook & Ink',
    category: 'Solitude',
    src: 'https://images.unsplash.com/photo-1455390582262-044cdead277a',
    alt: 'Fountain pen resting on open journal pages in soft light',
    location: 'Bridge Cabin',
    year: '2025',
    exif: '50mm · f/2.8 · 1/250s · ISO 400',
    story: 'Notes scribbled after evening watch before the sea journal entries are typed.',
  },
  {
    id: '0012',
    title: 'Cabin Shelf',
    category: 'Solitude',
    src: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d',
    alt: 'Stacked books resting in warm quiet window light',
    location: 'At Sea',
    year: '2025',
    exif: '35mm · f/4.0 · 1/200s · ISO 400',
    story: 'Paperbacks carried across three oceans, worn soft at every corner.',
  },
  {
    id: '0013',
    title: 'Harbor Café Window',
    category: 'Solitude',
    src: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0',
    alt: 'Quiet café corner illuminated by soft daylight',
    location: 'Rotterdam',
    year: '2025',
    exif: '35mm · f/2.0 · 1/320s · ISO 320',
    story: 'An hour of espresso and stillness after clearing customs.',
  },
  {
    id: '0014',
    title: 'Long Road Beyond Port',
    category: 'Voyages',
    src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    alt: 'Wide empty coastal road vanishing toward the horizon',
    location: 'Suez Road',
    year: '2025',
    exif: '28mm · f/8.0 · 1/1000s · ISO 100',
    story: 'Every voyage eventually trades open water for a quiet stretch of highway.',
  },
  {
    id: '0015',
    title: 'Calm Mirror at Dusk',
    category: 'Seascapes',
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
    alt: 'Deep reflective water framed by distant hills at dusk',
    location: 'Malacca Anchorage',
    year: '2025',
    exif: '35mm · f/5.6 · 1/400s · ISO 200',
    story: 'Last light settling flat across dark water as anchor lights flickered on.',
  },
];

const FALLBACK_BLOG_POSTS = [
  {
    id: 'midnight-watch-indian-ocean',
    title: 'Notes from the 00:00–04:00 Watch in the Indian Ocean',
    category: 'Voyage Logs',
    date: 'November 2026',
    readTime: '4 min read',
    location: '06°14′N 81°12′E',
    coverSrc: 'https://picsum.photos/1200/800?random=9',
    coverAlt: 'Sunlight breaking through dark ocean clouds over rippling waves',
    excerpt:
      'When the bridge lights dim to amber and the radar sweeps in quiet circles, the sea reveals a stillness rarely found ashore.',
    paragraphs: [
      'Every four-hour bridge watch carries its own rhythm, yet nothing compares to the midnight-to-four shift when the horizon vanishes into deep slate and the bow slices phosphorescent swells.',
      'Between plotting fixes and monitoring traffic across the shipping lane, I keep a compact 35mm camera slung near the chart table. You do not take many frames out here—most nights belong purely to observation—but when squall clouds part just before false dawn, the contrast of silver moonlight on steel deck plates feels unforgettable.',
      'Life at sea trains your eye to notice subtle changes: a shift in wind direction, a distant masthead light, or the brief second when spray catches deck floodlights before vanishing back into darkness.',
    ],
  },
  {
    id: 'why-i-shoot-monochrome',
    title: 'Why Monochrome Tells the Honest Story of the Sea',
    category: 'Photography',
    date: 'October 2026',
    readTime: '3 min read',
    location: 'Malacca Strait',
    coverSrc: 'https://picsum.photos/1200/800?random=10',
    coverAlt: 'Merchant cargo vessel crossing open ocean waters in monochrome',
    excerpt:
      'Removing color strips away tourist postcard clichés and leaves behind texture, scale, and the quiet tension between water and sky.',
    paragraphs: [
      'People often imagine maritime life as endless turquoise water and bright tropical sunsets. In truth, most days at sea live in shades of charcoal, pewter, mist, and salt-stained steel.',
      'Shooting in black and white lets me honor that reality without distraction. When color steps aside, your attention moves directly to geometry—the sweep of crane booms against overcast clouds, the crisp white wake trailing astern, and the solitary posture of a crewmate on lookout.',
      'For me, monochrome is not nostalgia; it is clarity. It turns an ordinary overcast afternoon into an enduring study of form and light.',
    ],
  },
  {
    id: 'shore-leave-stillness',
    title: 'Three Hours Ashore: Finding Quiet Geometry in Port Cities',
    category: 'Reflections',
    date: 'September 2026',
    readTime: '5 min read',
    location: 'Colombo & Singapore',
    coverSrc: 'https://picsum.photos/1200/800?random=11',
    coverAlt: 'Long concrete coastal bridge stretching over calm dark water',
    excerpt:
      'After fourteen days of unbroken ocean horizon, stepping onto solid concrete feels surreal—and every street corner becomes a study in vertical lines.',
    paragraphs: [
      'Port calls today are brief, often measured in hours rather than days. When cargo operations allow a short window ashore, I skip crowded shopping avenues and walk toward breakwaters, bridges, and quiet residential alleys.',
      'Transitioning from the rolling deck of a ship to stillness on land sharpens your senses. Look upward between tower blocks or down the length of an empty harbor causeway, and you notice how architecture mirrors maritime engineering—repetition, tension, and endurance against weather.',
      'A single wildflower pushing through cracked concrete near the jetty or gulls banking across flat harbor skies often stays with me longer than any landmark.',
    ],
  },
];

export let SITE_CONFIG = structuredClone(FALLBACK_SITE_CONFIG);
export let HERO_MEDIA = {
  portrait: FALLBACK_SITE_CONFIG.hero.portrait,
  alt: FALLBACK_SITE_CONFIG.hero.portraitAlt,
};
export let HOME_QUOTES = [...FALLBACK_HOME_QUOTES];
export let ALL_QUOTES = [...FALLBACK_ALL_QUOTES];
export let GALLERY_PHOTOS = [...FALLBACK_GALLERY_PHOTOS];
export let INITIAL_BLOG_POSTS = [...FALLBACK_BLOG_POSTS];

export let LAST_FETCH_NETWORK_FAILED = false;

export function getItemNumericId(items, item, fallbackIndex = 0) {
  if (item) {
    const rawId = item.id !== undefined && item.id !== null ? String(item.id).trim() : '';
    if (/^\d+$/.test(rawId)) {
      return rawId.padStart(4, '0');
    }
    const rawNum =
      item.number !== undefined && item.number !== null ? String(item.number).trim() : '';
    if (/^\d+$/.test(rawNum)) {
      return rawNum.padStart(4, '0');
    }
  }
  const idx = Array.isArray(items) && item ? items.indexOf(item) : -1;
  const resolvedIndex = idx >= 0 ? idx : Math.max(0, fallbackIndex);
  return String(resolvedIndex + 1).padStart(4, '0');
}

export function matchesItemHash(items, item, idx, rawHash) {
  if (!item || !rawHash) return false;
  const cleanHash = String(rawHash).replace(/^#/, '').trim();
  if (!cleanHash) return false;

  const strippedPrefix = cleanHash.replace(/^id-/i, '');
  const numericCode = getItemNumericId(items, item, idx);

  if (cleanHash === numericCode || strippedPrefix === numericCode) {
    return true;
  }
  if (/^\d+$/.test(strippedPrefix) && strippedPrefix.padStart(4, '0') === numericCode) {
    return true;
  }
  const itemId = item.id !== undefined && item.id !== null ? String(item.id).trim() : '';
  return Boolean(itemId && (itemId === cleanHash || itemId === strippedPrefix));
}

let loadPromise = null;

async function fetchJson(url, timeoutMs = 6000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    return await response.json();
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

export async function verifyInternetConnectivity(timeoutMs = 4500) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(`${DATA_ENDPOINTS.site}?ping=${Date.now()}`, {
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    return response.ok || response.status < 500;
  } catch {
    return false;
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

function sanitizeCssColor(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || /[;{}]/.test(trimmed)) return fallback;
  return trimmed;
}

function mergeThemeConfig(raw) {
  const rawTheme = raw && typeof raw.theme === 'object' && raw.theme ? raw.theme : {};
  const explicitBg =
    rawTheme.background ??
    rawTheme.root ??
    rawTheme.bg ??
    raw?.uiColor ??
    raw?.rootColor;
  const background = sanitizeCssColor(explicitBg, DEFAULT_THEME.background);
  const text = sanitizeCssColor(rawTheme.text, DEFAULT_THEME.text);
  const muted = sanitizeCssColor(rawTheme.muted, DEFAULT_THEME.muted);
  const accent = sanitizeCssColor(rawTheme.accent, DEFAULT_THEME.accent);
  const accentText = sanitizeCssColor(rawTheme.accentText, DEFAULT_THEME.accentText);
  const border = sanitizeCssColor(rawTheme.border, DEFAULT_THEME.border);

  const bgChanged = background.toLowerCase() !== DEFAULT_THEME.background;
  const surface = sanitizeCssColor(
    rawTheme.surface,
    bgChanged
      ? `color-mix(in srgb, ${background} 94%, ${text} 6%)`
      : DEFAULT_THEME.surface
  );
  const card = sanitizeCssColor(
    rawTheme.card,
    bgChanged
      ? `color-mix(in srgb, ${background} 90%, ${text} 10%)`
      : DEFAULT_THEME.card
  );

  return {
    background,
    surface,
    card,
    text,
    muted,
    accent,
    accentText,
    border,
  };
}

export function applySiteTheme(theme = SITE_CONFIG.theme) {
  if (typeof document === 'undefined') return;
  const resolved = { ...DEFAULT_THEME, ...(theme || {}) };
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--ui-bg', resolved.background);
  rootStyle.setProperty('--ui-surface', resolved.surface);
  rootStyle.setProperty('--ui-card', resolved.card);
  rootStyle.setProperty('--ui-text', resolved.text);
  rootStyle.setProperty('--ui-muted', resolved.muted);
  rootStyle.setProperty('--ui-accent', resolved.accent);
  rootStyle.setProperty('--ui-accent-text', resolved.accentText);
  rootStyle.setProperty('--ui-border', resolved.border);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved.background);
  }

  try {
    window.localStorage?.setItem(THEME_CACHE_KEY, JSON.stringify(resolved));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function optimizeImageUrl(url, targetWidth = 760, quality = 78) {
  if (typeof url !== 'string' || !url.trim()) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'images.unsplash.com') {
      const origW = Number(parsed.searchParams.get('w')) || 0;
      const finalW = origW > 0 ? Math.min(origW, targetWidth) : targetWidth;
      parsed.searchParams.delete('fit');
      parsed.searchParams.delete('crop');
      parsed.searchParams.delete('h');
      parsed.searchParams.delete('ar');
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('w', String(finalW));
      parsed.searchParams.set('q', String(quality));
      return parsed.toString();
    }
  } catch {
    return url;
  }
  return url;
}

export function buildImageSrcSet(url, widths = [480, 760, 1120], quality = 78) {
  if (typeof url !== 'string' || !url.includes('images.unsplash.com')) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'images.unsplash.com') return '';
    const origW = Number(parsed.searchParams.get('w')) || 0;
    const seen = new Set();
    const candidates = widths
      .map((w) => (origW > 0 ? Math.min(origW, w) : w))
      .filter((w) => {
        if (seen.has(w)) return false;
        seen.add(w);
        return true;
      });
    return candidates
      .map((w) => `${optimizeImageUrl(url, w, quality)} ${w}w`)
      .join(', ');
  } catch {
    return '';
  }
}

function mergeSiteConfig(raw) {
  if (!raw || typeof raw !== 'object') return structuredClone(FALLBACK_SITE_CONFIG);

  const theme = mergeThemeConfig(raw);

  const hero = {
    ...FALLBACK_SITE_CONFIG.hero,
    ...(raw.hero && typeof raw.hero === 'object' ? raw.hero : {}),
  };
  if (!Array.isArray(hero.roleLines) || hero.roleLines.length === 0) {
    hero.roleLines = [...FALLBACK_SITE_CONFIG.hero.roleLines];
  }

  const bio =
    typeof raw.bio === 'string'
      ? { lead: '', highlight: '', rest: raw.bio }
      : {
          ...FALLBACK_SITE_CONFIG.bio,
          ...(raw.bio && typeof raw.bio === 'object' ? raw.bio : {}),
        };

  const showMetrics =
    typeof raw.showMetrics === 'boolean' ? raw.showMetrics : FALLBACK_SITE_CONFIG.showMetrics;

  const metrics = Array.isArray(raw.metrics)
    ? raw.metrics
    : [...FALLBACK_SITE_CONFIG.metrics];

  const explore = {
    ...FALLBACK_SITE_CONFIG.explore,
    ...(raw.explore && typeof raw.explore === 'object' ? raw.explore : {}),
  };

  const rawConnect = raw.connect && typeof raw.connect === 'object' ? raw.connect : {};
  const connect = {
    ...FALLBACK_SITE_CONFIG.connect,
    ...rawConnect,
    socials: {
      ...FALLBACK_SITE_CONFIG.connect.socials,
      ...(rawConnect.socials && typeof rawConnect.socials === 'object' ? rawConnect.socials : {}),
    },
  };

  return {
    theme,
    hero,
    bio,
    showMetrics,
    metrics,
    explore,
    connect,
    footerText:
      typeof raw.footerText === 'string' && raw.footerText.trim()
        ? raw.footerText
        : FALLBACK_SITE_CONFIG.footerText,
  };
}

export async function loadPortfolioData({ force = false } = {}) {
  if (loadPromise && !force) {
    return loadPromise;
  }

  loadPromise = (async () => {
    const results = await Promise.allSettled([
      fetchJson(DATA_ENDPOINTS.site),
      fetchJson(DATA_ENDPOINTS.gallery),
      fetchJson(DATA_ENDPOINTS.quotes),
      fetchJson(DATA_ENDPOINTS.journal),
    ]);
    const [siteRes, galleryRes, quotesRes, journalRes] = results;

    const allFailed = results.every((r) => r.status === 'rejected');
    LAST_FETCH_NETWORK_FAILED =
      allFailed && typeof navigator !== 'undefined' && navigator.onLine === false;

    if (siteRes.status === 'fulfilled' && siteRes.value) {
      SITE_CONFIG = mergeSiteConfig(siteRes.value);
      applySiteTheme(SITE_CONFIG.theme);
      HERO_MEDIA = {
        portrait: SITE_CONFIG.hero.portrait,
        alt: SITE_CONFIG.hero.portraitAlt,
      };
    } else {
      applySiteTheme(SITE_CONFIG.theme);
    }

    if (galleryRes.status === 'fulfilled' && Array.isArray(galleryRes.value) && galleryRes.value.length > 0) {
      GALLERY_PHOTOS = galleryRes.value;
    }

    if (quotesRes.status === 'fulfilled' && quotesRes.value) {
      const payload = quotesRes.value;
      if (Array.isArray(payload)) {
        if (payload.length > 0) {
          ALL_QUOTES = payload;
          HOME_QUOTES = payload.slice(0, 4);
        }
      } else {
        if (Array.isArray(payload.homeQuotes) && payload.homeQuotes.length > 0) {
          HOME_QUOTES = payload.homeQuotes;
        }
        if (Array.isArray(payload.allQuotes) && payload.allQuotes.length > 0) {
          ALL_QUOTES = payload.allQuotes;
        } else if (Array.isArray(payload.homeQuotes) && payload.homeQuotes.length > 0) {
          ALL_QUOTES = payload.homeQuotes;
        }
      }
    }

    if (journalRes.status === 'fulfilled' && Array.isArray(journalRes.value) && journalRes.value.length > 0) {
      INITIAL_BLOG_POSTS = journalRes.value;
    }

    return {
      SITE_CONFIG,
      HERO_MEDIA,
      HOME_QUOTES,
      ALL_QUOTES,
      GALLERY_PHOTOS,
      INITIAL_BLOG_POSTS,
    };
  })();

  return loadPromise;
}
