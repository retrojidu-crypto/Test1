import {
  HERO_MEDIA,
  HOME_QUOTES,
  GALLERY_PHOTOS,
  SITE_CONFIG,
  LAST_FETCH_NETWORK_FAILED,
  loadPortfolioData,
  verifyInternetConnectivity,
  optimizeImageUrl,
  buildImageSrcSet,
  applySiteTheme,
} from './data.js';
import { bindImageShimmer, createFallbackTile } from './shimmer.js';
import { initLightbox, openLightbox } from './lightbox.js';
import { renderQuotesView } from './quotesView.js';
import { renderGalleryView } from './galleryView.js';
import { renderBlogView } from './blogView.js';

const ROUTE_META = {
  home: {
    slug: '',
    title: 'Jahidul Islam Jihad — Mariner & Photographer',
    label: 'Home',
  },
  quote: {
    slug: 'quote',
    title: 'Quotes — Jahidul Islam Jihad',
    label: 'Quote',
  },
  gallery: {
    slug: 'gallery',
    title: 'Gallery — Jahidul Islam Jihad',
    label: 'Gallery',
  },
  journal: {
    slug: 'journal',
    title: 'Sea Journal & Essays — Jahidul Islam Jihad',
    label: 'Journal',
  },
};

function getAppBasePath() {
  const p = window.location.pathname || '/';
  const stripped = p.replace(
    /\/(index\.html|quotes?\.html|quotes?|gallery\.html|gallery|blog\.html|blog|journal\.html|journal)\/?$/i,
    '/'
  );
  return stripped.endsWith('/') ? stripped : `${stripped}/`;
}

function getRouteUrl(route) {
  const meta = ROUTE_META[route] || ROUTE_META.home;
  return `${getAppBasePath()}${meta.slug}`;
}

function resolveRouteFromLocation() {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  if (
    path.endsWith('/quote') ||
    path.endsWith('/quote.html') ||
    path.endsWith('/quotes') ||
    path.endsWith('/quotes.html')
  ) {
    return 'quote';
  }
  if (path.endsWith('/gallery') || path.endsWith('/gallery.html')) {
    return 'gallery';
  }
  if (
    path.endsWith('/journal') ||
    path.endsWith('/journal.html') ||
    path.endsWith('/blog') ||
    path.endsWith('/blog.html')
  ) {
    return 'journal';
  }
  if (path.endsWith('/index.html')) {
    return 'home';
  }

  const bodyRoute = document.body.getAttribute('data-route');
  if (bodyRoute === 'quotes') return 'quote';
  if (bodyRoute === 'blog') return 'journal';
  return ROUTE_META[bodyRoute] ? bodyRoute : 'home';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatQuoteIndex(index, total) {
  const safeTotal = Math.max(1, total);
  return `${String(index + 1).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}

function waitForImagesAndMinTime(
  images,
  minDurationMs,
  startTime,
  onComplete,
  maxTimeoutMs = 8000
) {
  let done = false;
  const finishIfReady = () => {
    if (done) return;
    done = true;
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minDurationMs - elapsed);
    if (remaining === 0) {
      onComplete();
    } else {
      window.setTimeout(onComplete, remaining);
    }
  };

  const validImgs = Array.from(images || []).filter(
    (img) =>
      img &&
      img.getAttribute('src') &&
      img.loading !== 'lazy' &&
      !img.closest('[aria-modal="true"], .hidden')
  );
  if (validImgs.length === 0) {
    finishIfReady();
    return;
  }

  let settledCount = 0;
  const markOneSettled = () => {
    settledCount += 1;
    if (settledCount >= validImgs.length) {
      finishIfReady();
    }
  };

  validImgs.forEach((img) => {
    if (img.complete) {
      markOneSettled();
      return;
    }
    let marked = false;
    const mark = () => {
      if (marked) return;
      marked = true;
      markOneSettled();
    };
    img.addEventListener('load', mark, { once: true });
    img.addEventListener('error', mark, { once: true });
    if (typeof img.decode === 'function') {
      img.decode().then(mark).catch(() => {});
    }
  });

  window.setTimeout(finishIfReady, maxTimeoutMs);
}

function dismissPreloader() {
  const preloader = document.getElementById('page-preloader');
  if (!preloader) return;
  preloader.classList.add('is-hidden');
  preloader.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => {
    preloader.style.display = 'none';
  }, 460);
}

function waitForInitialPreload(images) {
  const preloader = document.getElementById('page-preloader');
  if (!preloader) {
    return;
  }

  const startTime =
    typeof window.__preloaderStart === 'number' ? window.__preloaderStart : Date.now();
  waitForImagesAndMinTime(images, 700, startTime, dismissPreloader, 8000);
}

let compassHideTimer = null;

function ensureCompassOverlay() {
  let overlay = document.getElementById('route-compass-loader');
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.id = 'route-compass-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.className =
    'route-compass-overlay ui-bg ui-text is-hidden fixed inset-0 z-50 flex flex-col items-center justify-center';

  overlay.innerHTML = `
    <svg
      viewBox="0 0 96 96"
      class="w-20 h-20 text-neutral-200"
      fill="none"
      aria-hidden="true"
    >
      <!-- Outer Compass Bezel -->
      <circle cx="48" cy="48" r="38" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.25" />
      <circle cx="48" cy="48" r="32" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.5" />

      <!-- Slowly Rotating Degree Rose & Ticks -->
      <g class="compass-rose-spin">
        <line x1="48" y1="10" x2="48" y2="17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <line x1="48" y1="79" x2="48" y2="86" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <line x1="10" y1="48" x2="17" y2="48" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <line x1="79" y1="48" x2="86" y2="48" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        <line x1="21.1" y1="21.1" x2="25.5" y2="25.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" />
        <line x1="70.5" y1="70.5" x2="74.9" y2="74.9" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" />
        <line x1="74.9" y1="21.1" x2="70.5" y2="25.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" />
        <line x1="25.5" y1="70.5" x2="21.1" y2="74.9" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" />
      </g>

      <!-- Cardinal Labels -->
      <text x="48" y="25" text-anchor="middle" fill="currentColor" font-size="6.5" font-weight="600" letter-spacing="0.12em">N</text>
      <text x="48" y="75.5" text-anchor="middle" fill="currentColor" fill-opacity="0.5" font-size="5.5" letter-spacing="0.12em">S</text>
      <text x="72.5" y="50" text-anchor="middle" fill="currentColor" fill-opacity="0.5" font-size="5.5" letter-spacing="0.12em">E</text>
      <text x="23.5" y="50" text-anchor="middle" fill="currentColor" fill-opacity="0.5" font-size="5.5" letter-spacing="0.12em">W</text>

      <!-- Oscillating Marine Compass Needle -->
      <g class="compass-needle-seek">
        <polygon points="48,22 52.2,48 48,45 43.8,48" fill="currentColor" />
        <polygon points="48,74 52.2,48 48,51 43.8,48" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.6" stroke-width="0.9" />
      </g>

      <!-- Pivot Cap -->
      <circle cx="48" cy="48" r="3" fill="var(--ui-bg)" stroke="currentColor" stroke-width="1.5" />
    </svg>
    <p id="route-compass-label" class="mt-4 font-serif italic text-xs tracking-[0.22em] text-neutral-300">
      Charting Course
    </p>
  `;

  document.body.appendChild(overlay);
  return overlay;
}

function showCompassLoader(routeLabel) {
  if (compassHideTimer !== null) {
    window.clearTimeout(compassHideTimer);
    compassHideTimer = null;
  }
  const overlay = ensureCompassOverlay();
  const labelEl = overlay.querySelector('#route-compass-label');
  if (labelEl) {
    labelEl.textContent = routeLabel ? `Navigating · ${routeLabel}` : 'Charting Course';
  }
  overlay.style.display = 'flex';
  void overlay.offsetWidth;
  overlay.classList.remove('is-hidden');
  overlay.setAttribute('aria-hidden', 'false');
}

function hideCompassLoader() {
  const overlay = document.getElementById('route-compass-loader');
  if (!overlay) return;
  overlay.classList.add('is-hidden');
  overlay.setAttribute('aria-hidden', 'true');
  compassHideTimer = window.setTimeout(() => {
    if (overlay.classList.contains('is-hidden')) {
      overlay.style.display = 'none';
    }
  }, 280);
}

function renderShipWaveIndicator() {
  return `
    <span class="wave-viewport-mask inline-flex flex-col items-center justify-center overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 84 44" class="w-16 h-10 text-neutral-200 group-hover:text-white transition-colors" fill="none">
        <!-- Detailed Ocean Vessel Silhouette with Natural Swell Heave -->
        <g class="ship-swell">
          <!-- Hull -->
          <path
            d="M21 23.5H63.5L59 29.2C58.6 29.7 58 30 57.3 30H25.2C24.5 30 23.9 29.6 23.5 29L21 23.5Z"
            fill="currentColor"
            fill-opacity="0.14"
            stroke="currentColor"
            stroke-width="1.35"
            stroke-linejoin="round"
          />
          <!-- Bow sheer & deckhouse bridge -->
          <path
            d="M31 23.5V17.5H45.5V23.5M34 17.5V14H42V17.5"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linejoin="round"
          />
          <!-- Mast, yardarm & funnel -->
          <path
            d="M38 14V8.5M34.5 11H41.5M49 23.5V18.5H52.5V23.5"
            stroke="currentColor"
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <!-- Tiny bridge windows -->
          <line x1="35.5" y1="15.8" x2="40.5" y2="15.8" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity="0.7" />
        </g>

        <!-- Seamless Looping 2-Line Waves (200% width path translated smoothly by -50%) -->
        <g class="wave-track-1">
          <path
            d="M0 32.5 C7 30 14 30 21 32.5 C28 35 35 35 42 32.5 C49 30 56 30 63 32.5 C70 35 77 35 84 32.5 C91 30 98 30 105 32.5 C112 35 119 35 126 32.5 C133 30 140 30 147 32.5 C154 35 161 35 168 32.5"
            stroke="currentColor"
            stroke-width="1.35"
            stroke-linecap="round"
          />
        </g>
        <g class="wave-track-2">
          <path
            d="M0 37.5 C7 35 14 35 21 37.5 C28 40 35 40 42 37.5 C49 35 56 35 63 37.5 C70 40 77 40 84 37.5 C91 35 98 35 105 37.5 C112 40 119 40 126 37.5 C133 35 140 35 147 37.5 C154 40 161 40 168 37.5"
            stroke="currentColor"
            stroke-opacity="0.52"
            stroke-width="1.2"
            stroke-linecap="round"
          />
        </g>
      </svg>
    </span>
  `;
}

function renderQuoteSignature(signatureId) {
  switch (signatureId) {
    case 'jihad-monogram':
      return `
        <svg viewBox="0 0 116 42" class="w-22 h-8 text-neutral-300" fill="none" aria-label="Signed J. I. Jihad" role="img">
          <path d="M12 10C18 8 22 14 19 25C17 33 11 35 15 27C19 19 28 11 34 11C31 20 29 26 32 27C35 28 42 19 46 14C44 22 44 26 48 25C52 24 58 17 62 12C65 9 60 25 65 25C69 25 75 18 80 18C77 22 77 25 81 24C86 23 94 17 104 14" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M26 24H39M70 11L72 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>`;
    case 'jihad-lens':
      return `
        <svg viewBox="0 0 116 42" class="w-22 h-8 text-neutral-300" fill="none" aria-label="Signed Jihad — Lens" role="img">
          <path d="M15 24C22 13 30 7 33 8C35 9 27 31 21 35C16 38 11 34 15 28C19 22 33 19 41 20C39 24 39 27 42 26C46 25 53 16 58 14C55 21 55 26 60 25C65 24 72 18 78 19C76 23 78 26 84 24C91 22 99 16 106 16" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M16 32C40 29 72 28 102 30" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.15" stroke-linecap="round" />
        </svg>`;
    case 'jahidul-full':
      return `
        <svg viewBox="0 0 120 42" class="w-24 h-8 text-neutral-300" fill="none" aria-label="Signed Jahidul Islam" role="img">
          <path d="M10 27C18 14 25 6 29 7C31 8 22 32 16 36C11 39 7 34 12 28C17 22 27 19 34 21C32 25 32 27 35 26C39 25 44 18 48 12C49 9 45 26 49 26C53 26 59 18 63 14C62 21 63 25 67 24C71 23 76 16 80 10C82 7 77 25 81 25C85 25 90 20 94 19C92 23 93 25 97 24C102 23 108 18 113 15" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M41 13L42 12M65 11L66 10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        </svg>`;
    case 'jihad-classic':
    default:
      return `
        <svg viewBox="0 0 110 42" class="w-20 h-8 text-neutral-300" fill="none" aria-label="Signed Jihad" role="img">
          <path d="M14 26C21 15 28 7 32 7C34 7 25 32 19 36C14 39 9 35 13 29C17 23 30 18 37 19C35 24 34 27 36 27C39 27 44 21 47 16C48 14 45 26 49 26C53 26 59 16 64 11C66 9 61 25 65 25C68 25 73 20 77 19C74 22 74 25 77 25C81 25 88 18 93 15C90 21 89 26 93 25C97 24 102 20 105 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M42 13L43 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>`;
  }
}

function renderSocialButtons(socials = {}) {
  const items = [
    {
      key: 'youtube',
      label: 'Visit Jahidul Islam Jihad on YouTube',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" /></svg>`,
    },
    {
      key: 'instagram',
      label: 'Visit Jahidul Islam Jihad on Instagram',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>`,
    },
    {
      key: 'linkedin',
      label: 'Visit Jahidul Islam Jihad on LinkedIn',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" /></svg>`,
    },
    {
      key: 'github',
      label: 'Visit Jahidul Islam Jihad on GitHub',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>`,
    },
    {
      key: 'x',
      label: 'Visit Jahidul Islam Jihad on X',
      svg: `<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>`,
    },
  ];

  return items
    .filter(({ key }) => typeof socials[key] === 'string' && socials[key].trim().length > 0)
    .map(
      ({ key, label, svg }) => `
        <a
          href="${escapeHtml(socials[key].trim())}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${escapeHtml(label)}"
          class="social-icon-btn inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/5 border border-white/12 text-neutral-300 hover:-translate-y-1 hover:bg-white hover:text-neutral-950 hover:border-white hover:shadow-[0_6px_20px_rgba(255,255,255,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          ${svg}
        </a>
      `
    )
    .join('');
}

function renderHomeView(container, { waitPreloader = false } = {}) {
  const hero = SITE_CONFIG.hero;
  const bio = SITE_CONFIG.bio;
  const explore = SITE_CONFIG.explore;
  const connect = SITE_CONFIG.connect;
  const visibleMetrics =
    SITE_CONFIG.showMetrics !== false && Array.isArray(SITE_CONFIG.metrics)
      ? SITE_CONFIG.metrics
      : [];
  const hasMetrics = visibleMetrics.length > 0;
  const roleLinesHtml = (hero.roleLines || []).map((line) => escapeHtml(line)).join('<br />');
  const firstQuote = HOME_QUOTES[0];

  container.innerHTML = `
    <div class="ui-bg ui-text min-h-screen flex flex-col spa-view-active">
      <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
        <!-- HEADER / HERO SECTION (Full-Bleed Editorial Portrait, Compass Star, Hairline Menu & Wave Curve) -->
        <section
          id="home"
          aria-label="Introduction"
          class="ui-bg relative overflow-hidden min-h-[82svh] sm:min-h-[84svh] md:min-h-[620px] lg:min-h-[690px] flex flex-col justify-between"
        >
          <!-- Full-Bleed Portrait Stage -->
          <div aria-hidden="true" class="absolute inset-0 pointer-events-none overflow-hidden">
            <div class="relative w-full h-full md:ml-[14%] md:w-[86%] lg:ml-[18%] lg:w-[82%]">
              <img
                id="hero-portrait"
                src="${escapeHtml(hero.portrait || HERO_MEDIA.portrait)}"
                alt="${escapeHtml(hero.portraitAlt || HERO_MEDIA.alt)}"
                decoding="async"
                fetchpriority="high"
                referrerPolicy="no-referrer"
                class="w-full h-full object-cover object-[50%_15%] md:object-[58%_16%] grayscale contrast-115 opacity-90"
              />
            </div>
            <!-- Editorial Scrim Preserving Portrait Highlights & Legible Left Typography -->
            <div class="hero-editorial-scrim absolute inset-0"></div>
          </div>

          <!-- Top Corner Header Marks: 4-Point Compass Star & Minimal Hairline Menu -->
          <header class="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-5 sm:pt-7 flex items-center justify-between">
            <a
              href="./"
              data-spa-link="home"
              aria-label="Jahidul Islam Jihad — Home"
              class="inline-flex items-center justify-center w-11 h-11 -ml-2 text-white/95 hover:text-white hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
            >
              <svg viewBox="0 0 36 36" class="w-7 h-7 sm:w-8 sm:h-8 drop-shadow" fill="currentColor" aria-hidden="true">
                <path d="M18 1.5L20.4 14.2L34.5 18L20.4 21.8L18 34.5L15.6 21.8L1.5 18L15.6 14.2Z" />
                <path d="M18 18L24.5 11.5M18 18L24.5 24.5M18 18L11.5 24.5M18 18L11.5 11.5" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity="0.72" />
              </svg>
            </a>

            <div class="relative">
              <button
                id="hero-menu-btn"
                type="button"
                aria-label="Open navigation menu"
                aria-expanded="false"
                aria-controls="hero-nav-drawer"
                class="inline-flex items-center justify-end w-11 h-11 -mr-1 text-white/85 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md cursor-pointer group"
              >
                <span class="flex flex-col items-end gap-1.5">
                  <span
                    id="hero-menu-line-1"
                    class="block w-8 sm:w-9 h-[1.5px] bg-current rounded-full transition-all duration-200 group-hover:w-10"
                  ></span>
                  <span
                    id="hero-menu-line-2"
                    class="block w-0 h-[1.5px] bg-current rounded-full opacity-0 transition-all duration-200"
                  ></span>
                </span>
              </button>

              <nav
                id="hero-nav-drawer"
                aria-label="Primary navigation"
                class="hidden ui-surface ui-border absolute right-0 top-12 w-48 rounded-xl border p-1.5 shadow-2xl backdrop-blur-md"
              >
                <a
                  href="./gallery"
                  data-spa-link="gallery"
                  class="ui-text block px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  Gallery
                </a>
                <a
                  href="./journal"
                  data-spa-link="journal"
                  class="ui-text block px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  Sea Journal
                </a>
                <a
                  href="./quote"
                  data-spa-link="quote"
                  class="ui-text block px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  All Quotes
                </a>
                <a
                  href="#contact"
                  class="ui-muted hover:text-white block px-3.5 py-2.5 rounded-lg text-xs sm:text-sm transition-colors"
                >
                  Let&rsquo;s Connect
                </a>
              </nav>
            </div>
          </header>

          <!-- Editorial Typography Block Overlaid in Lower-Left -->
          <div class="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-28 sm:pt-32 md:pt-20 pb-16 sm:pb-24 md:pb-24 flex items-end justify-between gap-8">
            <div class="max-w-xl space-y-5">
              <p class="ui-muted text-[11px] font-medium uppercase tracking-[0.28em]">
                ${escapeHtml(hero.greeting)}
              </p>

              <h1 class="ui-text font-serif font-normal text-[40px] sm:text-[48px] lg:text-[60px] leading-[1.03] tracking-tight">
                ${escapeHtml(hero.firstName)}
                <span class="block italic font-normal text-[36px] sm:text-[44px] lg:text-[56px] text-neutral-100 mt-1">
                  ${escapeHtml(hero.lastName)}
                </span>
              </h1>

              <div class="flex items-start gap-4 pt-1">
                <span aria-hidden="true" class="w-8 h-px bg-white/35 mt-3 shrink-0"></span>
                <p class="text-sm sm:text-base leading-relaxed text-neutral-300">
                  ${roleLinesHtml}
                </p>
              </div>
            </div>

            <!-- Subtle Ship Scroll Cue on Bottom-Right -->
            <div class="hidden sm:flex items-center pb-1 shrink-0">
              <a
                href="#quotes"
                aria-label="Scroll down to quotes, biography, and gallery"
                title="Scroll down"
                class="inline-flex items-center justify-center min-h-[44px] min-w-[56px] px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white group"
              >
                ${renderShipWaveIndicator()}
              </a>
            </div>
          </div>

          <!-- Shallow Horizon Wave Curve Divider into Content -->
          <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 z-10 leading-none">
            <svg
              viewBox="0 0 1440 60"
              preserveAspectRatio="none"
              class="block w-full h-7 sm:h-10 md:h-12"
            >
              <path
                d="M0,12 C380,46 1040,46 1440,6 L1440,60 L0,60 Z"
                style="fill: var(--ui-bg);"
              />
              <path
                d="M0,12 C380,46 1040,46 1440,6"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                stroke-width="1.25"
              />
            </svg>
          </div>
        </section>

        <!-- QUOTES, BIO, MARITIME STATS & DEDICATED EXPLORE ACTIONS -->
        <section
          id="quotes"
          aria-label="Philosophy, biography, and maritime milestones"
          class="ui-bg ui-border-subtle border-b"
        >
          <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center">
              <!-- Column 1: Auto-Scrolling Quote Carousel -->
              <div id="quote-carousel" class="lg:col-span-4 lg:pr-10 flex flex-col justify-between">
                <div class="flex items-start gap-2.5 sm:gap-3">
                  <span
                    aria-hidden="true"
                    class="font-serif text-4xl sm:text-5xl leading-none text-neutral-500 select-none -mt-1 sm:-mt-2"
                  >
                    &ldquo;
                  </span>
                  <blockquote
                    id="quote-text"
                    aria-live="polite"
                    class="quote-stage font-serif text-xl sm:text-2xl leading-snug text-neutral-100 whitespace-pre-line min-h-[5.5rem]"
                  >${escapeHtml(firstQuote?.text || '')}</blockquote>
                </div>

                <div class="mt-5 pl-6 sm:pl-8 flex items-center justify-between gap-2 sm:gap-4">
                  <div class="flex items-center gap-2">
                    <button
                      id="quote-prev"
                      type="button"
                      aria-label="Previous quote"
                      class="ui-border inline-flex items-center justify-center w-9 h-9 rounded-full border text-neutral-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                    >
                      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 18l-6-6 6-6" />
                      </svg>
                    </button>

                    <span
                      id="quote-index"
                      class="ui-muted text-xs font-medium tracking-widest tabular-nums px-1"
                    >
                      ${formatQuoteIndex(0, HOME_QUOTES.length)}
                    </span>

                    <button
                      id="quote-next"
                      type="button"
                      aria-label="Next quote"
                      class="ui-border inline-flex items-center justify-center w-9 h-9 rounded-full border text-neutral-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                    >
                      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  </div>

                  <div id="quote-signature" class="quote-stage shrink-0">
                    ${renderQuoteSignature(firstQuote?.signatureId)}
                  </div>
                </div>
              </div>

              <!-- Column 2: Short Bio -->
              <div class="${hasMetrics ? 'lg:col-span-5' : 'lg:col-span-8'} lg:px-10 lg:border-l lg:border-white/10">
                <p class="ui-muted text-sm sm:text-[15px] leading-[1.75] max-w-prose">
                  ${escapeHtml(bio.lead)}${bio.highlight ? `<strong class="ui-text font-semibold">${escapeHtml(bio.highlight)}</strong>` : ''}${escapeHtml(bio.rest)}
                </p>
              </div>

              ${
                hasMetrics
                  ? `<!-- Column 3: Maritime & Photography Metrics -->
              <div class="lg:col-span-3 lg:pl-10 lg:border-l lg:border-white/10 w-full">
                <dl class="grid grid-cols-3 gap-3 sm:gap-6 text-center lg:text-left">
                  ${visibleMetrics
                    .map(
                      (metric) => `
                  <div class="flex flex-col items-center lg:items-start">
                    <dt class="order-2 ui-muted mt-1.5 text-[11px] sm:text-xs leading-snug">
                      ${escapeHtml(metric.label).replace(/\n/g, '<br />')}
                    </dt>
                    <dd class="order-1 ui-text font-serif text-2xl sm:text-3xl font-normal tracking-tight tabular-nums">
                      ${escapeHtml(metric.value)}
                    </dd>
                  </div>`
                    )
                    .join('')}
                </dl>
              </div>`
                  : ''
              }
            </div>

            <!-- Dedicated Eye-Catching Editorial Action Strip -->
            <div class="ui-border-subtle mt-10 pt-8 border-t flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <p class="ui-muted text-xs sm:text-sm">
                ${escapeHtml(explore.description)}
              </p>

              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href="./quote"
                  data-spa-link="quote"
                  class="ui-outline-btn inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-full border bg-white/[0.04] text-xs sm:text-sm font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <span>${escapeHtml(explore.quoteButton)}</span>
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>

                <a
                  href="./journal"
                  data-spa-link="journal"
                  class="ui-accent-fill inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] whitespace-nowrap shrink-0"
                >
                  <span>${escapeHtml(explore.journalButton)}</span>
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- MY GALLERY SECTION -->
        <section
          id="gallery"
          aria-labelledby="gallery-heading"
          class="ui-bg ui-border-subtle border-b"
        >
          <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
            <div class="flex items-center justify-between gap-4 mb-8">
              <div class="flex items-center gap-4">
                <span aria-hidden="true" class="hidden sm:block w-8 h-px bg-neutral-500"></span>
                <h2
                  id="gallery-heading"
                  class="ui-text font-serif text-2xl sm:text-3xl font-normal tracking-tight"
                >
                  My Gallery
                </h2>
              </div>

              <a
                href="./gallery"
                data-spa-link="gallery"
                class="ui-muted hover:text-white inline-flex items-center gap-2 min-h-[44px] px-2 text-xs sm:text-sm font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md whitespace-nowrap shrink-0"
              >
                <span class="md:hidden">See My World</span>
                <span class="hidden md:inline">Explore More</span>
                <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </a>
            </div>

            <!-- Mobile Horizontal Strip with Right-Edge Fade Hint & Pagination Dots -->
            <div class="md:hidden relative">
              <div
                id="mobile-gallery-strip"
                class="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 pr-10 no-scrollbar"
              ></div>
              <div
                id="mobile-gallery-fade"
                aria-hidden="true"
                class="mobile-strip-fade pointer-events-none absolute inset-y-0 right-0 w-12 transition-opacity duration-200"
              ></div>
            </div>
            <div
              id="mobile-gallery-dots"
              role="group"
              aria-label="Mobile gallery slide indicators"
              class="md:hidden mt-4 flex items-center justify-center gap-1.5"
            ></div>

            <div id="desktop-bento-grid" class="hidden md:grid md:grid-cols-12 gap-3"></div>
          </div>
        </section>
      </main>

      <!-- CONTACT & FOOTER -->
      <footer id="contact" aria-labelledby="connect-heading" class="ui-bg">
        <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-14 pb-8 md:pt-20 md:pb-10">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <!-- Left Centered Info & Socials -->
            <div class="lg:col-span-5 flex flex-col items-center text-center space-y-4">
              <h2
                id="connect-heading"
                class="ui-text font-serif text-3xl sm:text-4xl font-normal tracking-tight"
              >
                ${escapeHtml(connect.heading)}
              </h2>

              <p class="ui-muted text-sm sm:text-[15px] leading-relaxed">
                ${escapeHtml(connect.subtitle)}
              </p>

              <div class="pt-2 flex flex-wrap items-center justify-center gap-3">
                ${renderSocialButtons(connect.socials)}
              </div>
            </div>

            <!-- Right Contained Contact Form Card -->
            <div class="lg:col-span-7">
              <div class="ui-surface ui-border rounded-2xl border p-6 sm:p-8">
                <div
                  id="contact-success"
                  role="status"
                  aria-live="polite"
                  class="hidden flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p class="ui-text font-serif text-xl">
                      Message received, <span id="contact-success-name"></span>.
                    </p>
                    <p class="ui-muted text-sm mt-1">
                      Thank you for reaching out. I will respond as soon as the vessel reaches port.
                    </p>
                  </div>
                  <button
                    id="contact-reset"
                    type="button"
                    class="ui-outline-btn min-h-[44px] px-5 py-2 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                  >
                    Send Another
                  </button>
                </div>

                <form id="contact-form" novalidate class="space-y-5">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="flex flex-col">
                      <label for="contact-name" class="text-xs font-medium text-neutral-300 mb-2">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autocomplete="name"
                        placeholder="e.g. Tariq Rahman"
                        aria-describedby="contact-name-error"
                        class="ui-bg ui-border ui-text w-full min-h-[46px] px-4 py-3 rounded-lg border text-sm placeholder:text-neutral-600 focus:outline-none focus:border-white/45 focus-visible:ring-2 focus-visible:ring-white transition-colors"
                      />
                      <p id="contact-name-error" class="hidden mt-1.5 text-xs text-red-400"></p>
                    </div>

                    <div class="flex flex-col">
                      <label for="contact-email" class="text-xs font-medium text-neutral-300 mb-2">
                        Your Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autocomplete="email"
                        placeholder="you@example.com"
                        aria-describedby="contact-email-error"
                        class="ui-bg ui-border ui-text w-full min-h-[46px] px-4 py-3 rounded-lg border text-sm placeholder:text-neutral-600 focus:outline-none focus:border-white/45 focus-visible:ring-2 focus-visible:ring-white transition-colors"
                      />
                      <p id="contact-email-error" class="hidden mt-1.5 text-xs text-red-400"></p>
                    </div>
                  </div>

                  <div class="flex flex-col">
                    <label for="contact-message" class="text-xs font-medium text-neutral-300 mb-2">
                      Your Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows="4"
                      placeholder="Write your message or inquiry..."
                      aria-describedby="contact-message-error"
                      class="ui-bg ui-border ui-text w-full px-4 py-3 rounded-lg border text-sm placeholder:text-neutral-600 focus:outline-none focus:border-white/45 focus-visible:ring-2 focus-visible:ring-white transition-colors resize-none"
                    ></textarea>
                    <p id="contact-message-error" class="hidden mt-1.5 text-xs text-red-400"></p>
                  </div>

                  <div class="pt-1 flex justify-end">
                    <button
                      type="submit"
                      class="ui-accent-fill w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[46px] px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0e0e] cursor-pointer"
                    >
                      <span>Send Message</span>
                      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div class="ui-border-subtle ui-muted mt-14 pt-6 border-t flex items-center justify-center text-center text-xs">
            <p>${escapeHtml(SITE_CONFIG.footerText)}</p>
          </div>
        </div>
      </footer>
    </div>
  `;

  if (waitPreloader) {
    waitForInitialPreload([container.querySelector('#hero-portrait')]);
  }

  // Minimal Hero Top-Right Hairline Menu Drawer
  const heroMenuBtn = container.querySelector('#hero-menu-btn');
  const heroNavDrawer = container.querySelector('#hero-nav-drawer');
  const heroMenuLine1 = container.querySelector('#hero-menu-line-1');
  const heroMenuLine2 = container.querySelector('#hero-menu-line-2');

  const setHeroMenuOpen = (isOpen) => {
    if (!heroMenuBtn || !heroNavDrawer) return;
    heroMenuBtn.setAttribute('aria-expanded', String(isOpen));
    heroMenuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    if (isOpen) {
      heroNavDrawer.classList.remove('hidden');
      heroMenuLine1?.classList.add('rotate-45', 'translate-y-[3.5px]');
      heroMenuLine2?.classList.remove('w-0', 'opacity-0');
      heroMenuLine2?.classList.add('w-8', 'sm:w-9', 'opacity-100', '-rotate-45', '-translate-y-[3.5px]');
    } else {
      heroNavDrawer.classList.add('hidden');
      heroMenuLine1?.classList.remove('rotate-45', 'translate-y-[3.5px]');
      heroMenuLine2?.classList.add('w-0', 'opacity-0');
      heroMenuLine2?.classList.remove('w-8', 'sm:w-9', 'opacity-100', '-rotate-45', '-translate-y-[3.5px]');
    }
  };

  heroMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const currentlyOpen = heroMenuBtn.getAttribute('aria-expanded') === 'true';
    setHeroMenuOpen(!currentlyOpen);
  });

  heroNavDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setHeroMenuOpen(false));
  });

  const handleHeroDocClick = (e) => {
    if (!heroNavDrawer || heroNavDrawer.classList.contains('hidden')) return;
    if (heroMenuBtn?.contains(e.target) || heroNavDrawer.contains(e.target)) return;
    setHeroMenuOpen(false);
  };

  const handleHeroMenuEsc = (e) => {
    if (e.key === 'Escape' && heroMenuBtn?.getAttribute('aria-expanded') === 'true') {
      setHeroMenuOpen(false);
      heroMenuBtn.focus();
    }
  };

  document.addEventListener('click', handleHeroDocClick);
  document.addEventListener('keydown', handleHeroMenuEsc);

  // Initialize Auto-Scrolling Quotes & Swapping Signatures
  const quoteCarousel = container.querySelector('#quote-carousel');
  const quoteEl = container.querySelector('#quote-text');
  const indexEl = container.querySelector('#quote-index');
  const signatureEl = container.querySelector('#quote-signature');
  const prevBtn = container.querySelector('#quote-prev');
  const nextBtn = container.querySelector('#quote-next');

  container.querySelectorAll('.social-icon-btn').forEach((btn) => {
    let resetTimer = null;
    const triggerEffect = () => {
      if (resetTimer) window.clearTimeout(resetTimer);
      btn.classList.remove('is-clicked');
      void btn.offsetWidth;
      btn.classList.add('is-clicked');
      resetTimer = window.setTimeout(() => {
        btn.classList.remove('is-clicked');
      }, 500);
    };
    btn.addEventListener('pointerdown', triggerEffect, { passive: true });
    btn.addEventListener('click', triggerEffect);
  });

  let currentIndex = 0;
  let timerId = null;
  let isPaused = false;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderQuote(nextIdx) {
    if (!HOME_QUOTES.length) return;
    currentIndex = (nextIdx + HOME_QUOTES.length) % HOME_QUOTES.length;
    const item = HOME_QUOTES[currentIndex];
    if (!quoteEl || !indexEl) return;

    if (prefersReducedMotion) {
      quoteEl.textContent = item.text;
      indexEl.textContent = formatQuoteIndex(currentIndex, HOME_QUOTES.length);
      if (signatureEl) signatureEl.innerHTML = renderQuoteSignature(item.signatureId);
      return;
    }

    quoteEl.classList.add('is-fading');
    signatureEl?.classList.add('is-fading');
    window.setTimeout(() => {
      quoteEl.textContent = item.text;
      indexEl.textContent = formatQuoteIndex(currentIndex, HOME_QUOTES.length);
      if (signatureEl) signatureEl.innerHTML = renderQuoteSignature(item.signatureId);
      quoteEl.classList.remove('is-fading');
      signatureEl?.classList.remove('is-fading');
    }, 240);
  }

  function startAutoScroll() {
    if (timerId !== null) window.clearInterval(timerId);
    if (prefersReducedMotion || HOME_QUOTES.length <= 1) return;
    timerId = window.setInterval(() => {
      if (!isPaused) renderQuote(currentIndex + 1);
    }, 4500);
  }

  prevBtn?.addEventListener('click', () => {
    renderQuote(currentIndex - 1);
    startAutoScroll();
  });
  nextBtn?.addEventListener('click', () => {
    renderQuote(currentIndex + 1);
    startAutoScroll();
  });
  quoteCarousel?.addEventListener('mouseenter', () => {
    isPaused = true;
  });
  quoteCarousel?.addEventListener('mouseleave', () => {
    isPaused = false;
  });
  quoteCarousel?.addEventListener('focusin', () => {
    isPaused = true;
  });
  quoteCarousel?.addEventListener('focusout', () => {
    isPaused = false;
  });

  startAutoScroll();

  // Initialize Home Bento & Mobile Strip with Shimmer + Viewport-Aware Optimized Image Loading
  function createTile(photo, idx, extraClasses, imgOptions = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `img-shimmer ui-border group relative overflow-hidden rounded-xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] cursor-pointer ${extraClasses}`;
    button.setAttribute('aria-label', `View photograph: ${photo.title} (${photo.category})`);

    const img = document.createElement('img');
    img.alt = photo.alt;
    img.loading = imgOptions.loading || 'eager';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.className = 'w-full h-full object-cover grayscale contrast-110 group-hover:scale-[1.04]';

    const thumbWidth = imgOptions.thumbWidth || 640;
    bindImageShimmer(
      img,
      button,
      () => {
        img.replaceWith(createFallbackTile(photo.title));
      },
      optimizeImageUrl(photo.src, thumbWidth, 78),
      {
        srcset: buildImageSrcSet(photo.src, imgOptions.widths || [400, 640, 900], 78),
        sizes: imgOptions.sizes || '(max-width: 767px) 44vw, 25vw',
        fetchPriority: imgOptions.fetchPriority || 'auto',
      }
    );

    const scrim = document.createElement('div');
    scrim.setAttribute('aria-hidden', 'true');
    scrim.className =
      'absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3.5';

    const title = document.createElement('p');
    title.className = 'font-serif text-sm text-white leading-snug';
    title.textContent = photo.title;

    const meta = document.createElement('p');
    meta.className = 'text-[11px] text-neutral-300 mt-0.5';
    meta.textContent = [photo.location, photo.year].filter(Boolean).join(' · ');

    scrim.append(title, meta);
    button.append(img, scrim);
    button.addEventListener('click', () => openLightbox(GALLERY_PHOTOS, idx));
    return button;
  }

  const mobileTrack = container.querySelector('#mobile-gallery-strip');
  const mobileFade = container.querySelector('#mobile-gallery-fade');
  const mobileDots = container.querySelector('#mobile-gallery-dots');
  const desktopBento = container.querySelector('#desktop-bento-grid');

  const mobileTileButtons = [];
  const mobileDotButtons = [];
  let onMobileStripScroll = null;
  let mobileRendered = false;
  let desktopRendered = false;

  function populateMobileStrip() {
    if (!mobileTrack || mobileRendered) return;
    mobileRendered = true;
    const mobilePhotos = GALLERY_PHOTOS.slice(0, 8);
    mobilePhotos.forEach((photo, idx) => {
      const tile = createTile(
        photo,
        idx,
        'snap-start shrink-0 w-[42vw] min-w-[148px] max-w-[200px] aspect-[4/3]',
        {
          loading: idx < 3 ? 'eager' : 'lazy',
          thumbWidth: 420,
          widths: [320, 480],
          sizes: '44vw',
          fetchPriority: idx === 0 ? 'high' : idx < 3 ? 'auto' : 'low',
        }
      );
      mobileTileButtons.push(tile);
      mobileTrack.appendChild(tile);

      if (mobileDots) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Jump to photo ${idx + 1}: ${photo.title}`);
        dot.className =
          idx === 0
            ? 'h-1.5 w-5 rounded-full ui-dot-active transition-all duration-200 cursor-pointer'
            : 'h-1.5 w-1.5 rounded-full ui-dot-idle transition-all duration-200 cursor-pointer';
        dot.addEventListener('click', () => {
          tile.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        });
        mobileDotButtons.push(dot);
        mobileDots.appendChild(dot);
      }
    });

    if (mobilePhotos.length > 0) {
      const moreLink = document.createElement('a');
      moreLink.href = './gallery';
      moreLink.setAttribute('data-spa-link', 'gallery');
      moreLink.setAttribute('aria-label', 'Open full gallery page');
      moreLink.className =
        'ui-card ui-border group snap-start shrink-0 w-[42vw] min-w-[148px] max-w-[200px] aspect-[4/3] rounded-xl border text-neutral-200 hover:bg-white hover:text-neutral-950 transition-colors flex flex-col items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]';
      moreLink.innerHTML = `
        <span class="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/20 transition-colors">
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
          </svg>
        </span>
        <span class="text-xs font-medium tracking-wide">Explore Gallery</span>
      `;
      mobileTrack.appendChild(moreLink);
    } else {
      const emptyMobile = document.createElement('p');
      emptyMobile.className = 'ui-muted py-12 text-sm';
      emptyMobile.textContent = 'No photographs available yet.';
      mobileTrack.appendChild(emptyMobile);
    }

    const syncMobileGalleryIndicators = () => {
      const maxScroll = mobileTrack.scrollWidth - mobileTrack.clientWidth;
      if (mobileFade) {
        if (maxScroll <= 8 || mobileTrack.scrollLeft >= maxScroll - 8) {
          mobileFade.classList.add('opacity-0');
        } else {
          mobileFade.classList.remove('opacity-0');
        }
      }

      if (mobileDotButtons.length > 0 && mobileTileButtons.length > 0) {
        let closestIdx = 0;
        let smallestDist = Infinity;
        const currentScroll = mobileTrack.scrollLeft;
        mobileTileButtons.forEach((tile, i) => {
          const dist = Math.abs(tile.offsetLeft - currentScroll);
          if (dist < smallestDist) {
            smallestDist = dist;
            closestIdx = i;
          }
        });
        if (maxScroll > 0 && currentScroll >= maxScroll - 4) {
          closestIdx = mobileDotButtons.length - 1;
        }
        mobileDotButtons.forEach((dot, i) => {
          dot.className =
            i === closestIdx
              ? 'h-1.5 w-5 rounded-full ui-dot-active transition-all duration-200 cursor-pointer'
              : 'h-1.5 w-1.5 rounded-full ui-dot-idle transition-all duration-200 cursor-pointer';
        });
      }
    };

    onMobileStripScroll = syncMobileGalleryIndicators;
    mobileTrack.addEventListener('scroll', onMobileStripScroll, { passive: true });
    window.requestAnimationFrame(syncMobileGalleryIndicators);
  }

  function populateDesktopBento() {
    if (!desktopBento || desktopRendered || GALLERY_PHOTOS.length === 0) return;
    desktopRendered = true;
    const bentoPhotos = GALLERY_PHOTOS.slice(0, 8);
    const leadPhoto = bentoPhotos[0];
    const topItems = bentoPhotos.slice(1, 5);
    const bottomItems = bentoPhotos.slice(5, 8);

    const leadTile = createTile(leadPhoto, 0, 'md:col-span-5 h-[320px] lg:h-[372px]', {
      loading: 'eager',
      thumbWidth: 760,
      widths: [480, 760],
      sizes: '42vw',
      fetchPriority: 'high',
    });
    if (topItems.length === 0) {
      leadTile.style.gridColumn = '1 / -1';
    }
    desktopBento.appendChild(leadTile);

    if (topItems.length > 0) {
      const rightWrapper = document.createElement('div');
      rightWrapper.className = 'md:col-span-7 grid grid-rows-2 gap-3 h-[320px] lg:h-[372px]';
      if (bottomItems.length === 0) {
        rightWrapper.style.gridTemplateRows = 'minmax(0, 1fr)';
      }

      const topSpansByCount = {
        1: [''],
        2: ['col-span-6', 'col-span-6'],
        3: ['col-span-4', 'col-span-4', 'col-span-4'],
        4: ['col-span-3', 'col-span-4', 'col-span-2', 'col-span-3'],
      };
      const topRow = document.createElement('div');
      topRow.className = 'grid grid-cols-12 gap-3';
      const topSpans = topSpansByCount[topItems.length] || topSpansByCount[4];

      topItems.forEach((photo, i) => {
        const span = topSpans[i] || '';
        const tile = createTile(photo, 1 + i, `${span} h-full`.trim(), {
          loading: 'eager',
          thumbWidth: 480,
          widths: [320, 480],
          sizes: '18vw',
          fetchPriority: 'auto',
        });
        if (topItems.length === 1) {
          tile.style.gridColumn = '1 / -1';
        }
        topRow.appendChild(tile);
      });
      rightWrapper.appendChild(topRow);

      if (bottomItems.length > 0) {
        const bottomSpansByCount = {
          1: [''],
          2: ['col-span-6', 'col-span-6'],
          3: ['col-span-3', 'col-span-3', 'col-span-6'],
        };
        const bottomRow = document.createElement('div');
        bottomRow.className = 'grid grid-cols-12 gap-3';
        const bottomSpans = bottomSpansByCount[bottomItems.length] || bottomSpansByCount[3];

        bottomItems.forEach((photo, i) => {
          const span = bottomSpans[i] || '';
          const tile = createTile(photo, 5 + i, `${span} h-full`.trim(), {
            loading: 'eager',
            thumbWidth: 520,
            widths: [360, 560],
            sizes: '24vw',
            fetchPriority: 'auto',
          });
          if (bottomItems.length === 1) {
            tile.style.gridColumn = '1 / -1';
          }
          bottomRow.appendChild(tile);
        });
        rightWrapper.appendChild(bottomRow);
      }

      desktopBento.appendChild(rightWrapper);
    }
  }

  const desktopMq = window.matchMedia('(min-width: 768px)');
  const syncActiveGalleryViewport = (e) => {
    if (e.matches) {
      populateDesktopBento();
    } else {
      populateMobileStrip();
    }
  };
  syncActiveGalleryViewport(desktopMq);
  desktopMq.addEventListener('change', syncActiveGalleryViewport);

  // Contact Form Validation
  const form = container.querySelector('#contact-form');
  const statusBanner = container.querySelector('#contact-success');
  const statusNameEl = container.querySelector('#contact-success-name');
  const resetBtn = container.querySelector('#contact-reset');
  const nameInput = container.querySelector('#contact-name');
  const emailInput = container.querySelector('#contact-email');
  const messageInput = container.querySelector('#contact-message');
  const nameError = container.querySelector('#contact-name-error');
  const emailError = container.querySelector('#contact-email-error');
  const messageError = container.querySelector('#contact-message-error');

  function setError(input, errorEl, msg) {
    if (!input || !errorEl) return;
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
    } else {
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  [
    [nameInput, nameError],
    [emailInput, emailError],
    [messageInput, messageError],
  ].forEach(([input, errorEl]) => {
    input?.addEventListener('input', () => setError(input, errorEl, ''));
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = nameInput?.value.trim() || '';
    const emailVal = emailInput?.value.trim() || '';
    const messageVal = messageInput?.value.trim() || '';

    let hasError = false;
    if (!nameVal) {
      setError(nameInput, nameError, 'Please enter your name.');
      hasError = true;
    }
    if (!emailVal) {
      setError(emailInput, emailError, 'Please enter your email address.');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setError(emailInput, emailError, 'Please enter a valid email address.');
      hasError = true;
    }
    if (messageVal.length < 5) {
      setError(messageInput, messageError, 'Please write a brief message (at least 5 characters).');
      hasError = true;
    }
    if (hasError) return;

    if (statusNameEl) statusNameEl.textContent = nameVal;
    form.classList.add('hidden');
    statusBanner?.classList.remove('hidden');
    statusBanner?.classList.add('flex');
    form.reset();
  });

  resetBtn?.addEventListener('click', () => {
    statusBanner?.classList.add('hidden');
    statusBanner?.classList.remove('flex');
    form?.classList.remove('hidden');
    nameInput?.focus();
  });

  return () => {
    if (timerId !== null) window.clearInterval(timerId);
    document.removeEventListener('click', handleHeroDocClick);
    document.removeEventListener('keydown', handleHeroMenuEsc);
    desktopMq.removeEventListener('change', syncActiveGalleryViewport);
    if (mobileTrack && onMobileStripScroll) {
      mobileTrack.removeEventListener('scroll', onMobileStripScroll);
    }
  };
}

let currentCleanup = null;
let currentActiveRoute = null;
let routeTransitionSeq = 0;

function mountRoute(route, { pushHistory = false, scrollTop = true, isInitial = false } = {}) {
  const root = document.getElementById('spa-root');
  if (!root) return;

  const targetRoute = ROUTE_META[route] ? route : 'home';
  if (!isInitial && targetRoute === currentActiveRoute) {
    return;
  }

  const transitionId = ++routeTransitionSeq;
  const switchStartTime = Date.now();

  if (!isInitial) {
    showCompassLoader(ROUTE_META[targetRoute].label);
  }

  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  currentActiveRoute = targetRoute;
  document.body.setAttribute('data-route', targetRoute);
  const meta = ROUTE_META[targetRoute];
  document.title = meta.title;

  if (pushHistory) {
    window.history.pushState({ route: targetRoute }, '', getRouteUrl(targetRoute));
  }

  if (targetRoute === 'quote') {
    currentCleanup = renderQuotesView(root) || null;
  } else if (targetRoute === 'gallery') {
    currentCleanup = renderGalleryView(root) || null;
  } else if (targetRoute === 'journal') {
    currentCleanup = renderBlogView(root) || null;
  } else {
    currentCleanup = renderHomeView(root, { waitPreloader: isInitial }) || null;
  }

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (isInitial) {
    if (targetRoute !== 'home') {
      waitForInitialPreload([]);
    }
    return;
  }

  const targetImages =
    targetRoute === 'home'
      ? [root.querySelector('#hero-portrait')].filter(Boolean)
      : [];

  waitForImagesAndMinTime(
    targetImages,
    500,
    switchStartTime,
    () => {
      if (transitionId !== routeTransitionSeq) return;
      hideCompassLoader();
    },
    4000
  );
}

let offlineModalEl = null;
let isOfflineBlocked = false;

function ensureOfflineModal() {
  if (offlineModalEl) return offlineModalEl;

  const modal = document.createElement('div');
  modal.id = 'offline-blocking-modal';
  modal.setAttribute('role', 'alertdialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'offline-modal-title');
  modal.setAttribute('aria-describedby', 'offline-modal-desc');
  modal.className =
    'hidden fixed inset-0 items-center justify-center bg-black/80 backdrop-blur-sm p-6';
  modal.style.zIndex = '100';

  modal.innerHTML = `
    <div class="ui-surface ui-border w-full max-w-md rounded-2xl border p-6 sm:p-8 text-center shadow-2xl space-y-5">
      <div class="mx-auto inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 border border-white/12 text-neutral-200" aria-hidden="true">
        <svg viewBox="0 0 24 24" class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.6">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2 2l20 20" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M5.06 12.66a10.94 10.94 0 0 1 5.17-2.4" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.71 5.05A16 16 0 0 1 22.58 9" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.72 11.06A10.94 10.94 0 0 1 19 12.66" />
          <circle cx="12" cy="20" r="1" fill="currentColor" stroke="none" />
        </svg>
      </div>

      <div class="space-y-2">
        <p class="ui-muted text-[11px] font-medium uppercase tracking-[0.26em]">
          Signal Lost
        </p>
        <h2 id="offline-modal-title" class="ui-text font-serif text-2xl sm:text-3xl font-normal">
          No Internet Connection
        </h2>
        <p id="offline-modal-desc" class="ui-muted text-sm leading-relaxed">
          Your device appears to be offline. Connect to the internet to load photographs, essays, and portfolio updates.
        </p>
      </div>

      <div class="pt-1 space-y-3">
        <button
          id="offline-retry-btn"
          type="button"
          class="ui-accent-fill w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
        >
          Retry Connection
        </button>
        <p id="offline-status-note" aria-live="polite" class="text-xs text-neutral-500">
          Waiting for network signal...
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  offlineModalEl = modal;

  const retryBtn = modal.querySelector('#offline-retry-btn');
  const statusNote = modal.querySelector('#offline-status-note');

  retryBtn?.addEventListener('click', async () => {
    if (retryBtn) {
      retryBtn.setAttribute('disabled', 'true');
      retryBtn.textContent = 'Checking Signal...';
    }
    if (statusNote) {
      statusNote.textContent = 'Verifying internet connection...';
    }

    const ok = await verifyInternetConnectivity();
    if (ok) {
      await handleBackOnline();
    } else if (statusNote) {
      statusNote.textContent = 'Still offline — please check Wi-Fi or mobile data.';
    }

    if (retryBtn) {
      retryBtn.removeAttribute('disabled');
      retryBtn.textContent = 'Retry Connection';
    }
  });

  return modal;
}

function showOfflineBlockingPopup() {
  const modal = ensureOfflineModal();
  if (isOfflineBlocked) return;
  isOfflineBlocked = true;

  const statusNote = modal.querySelector('#offline-status-note');
  if (statusNote) {
    statusNote.textContent = 'Waiting for network signal...';
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  modal.querySelector('#offline-retry-btn')?.focus({ preventScroll: true });
}

function hideOfflineBlockingPopup() {
  if (!offlineModalEl || !isOfflineBlocked) return;
  isOfflineBlocked = false;
  offlineModalEl.classList.add('hidden');
  offlineModalEl.classList.remove('flex');
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
}

async function handleBackOnline() {
  hideOfflineBlockingPopup();
  await loadPortfolioData({ force: true });
  const activeRoute = currentActiveRoute || resolveRouteFromLocation();
  currentActiveRoute = null;
  mountRoute(activeRoute, { pushHistory: false, scrollTop: false, isInitial: false });
}

function initOfflineMonitor() {
  window.addEventListener('offline', () => {
    showOfflineBlockingPopup();
  });

  window.addEventListener('online', () => {
    handleBackOnline();
  });

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    showOfflineBlockingPopup();
  }
}

async function bootApp() {
  applySiteTheme(SITE_CONFIG.theme);
  const initialRoute = resolveRouteFromLocation();
  const cleanInitialUrl =
    getRouteUrl(initialRoute) + window.location.search + window.location.hash;
  window.history.replaceState({ route: initialRoute }, '', cleanInitialUrl);

  initLightbox();
  initOfflineMonitor();

  document.addEventListener('click', async (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = e.target instanceof Element ? e.target.closest('a[data-spa-link]') : null;
    if (!link) return;

    const targetRoute = link.getAttribute('data-spa-link');
    if (!targetRoute || !ROUTE_META[targetRoute]) return;

    e.preventDefault();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      showOfflineBlockingPopup();
      return;
    }
    await loadPortfolioData();
    mountRoute(targetRoute, { pushHistory: true, scrollTop: true, isInitial: false });
    document.getElementById('main-content')?.focus({ preventScroll: true });
  });

  window.addEventListener('popstate', async (e) => {
    const nextRoute = e.state?.route || resolveRouteFromLocation();
    await loadPortfolioData();
    mountRoute(nextRoute, { pushHistory: false, scrollTop: true, isInitial: false });
  });

  await loadPortfolioData();
  if (LAST_FETCH_NETWORK_FAILED) {
    showOfflineBlockingPopup();
  }

  mountRoute(initialRoute, { pushHistory: false, scrollTop: false, isInitial: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}
