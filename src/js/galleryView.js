import {
  GALLERY_PHOTOS,
  SITE_CONFIG,
  getItemNumericId,
  matchesItemHash,
  optimizeImageUrl,
  buildImageSrcSet,
} from './data.js';
import { bindImageShimmer, createFallbackTile } from './shimmer.js';
import { openLightbox } from './lightbox.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderGalleryView(container) {
  const categories = ['All', ...new Set(GALLERY_PHOTOS.map((p) => p.category).filter(Boolean))];

  container.innerHTML = `
    <div class="ui-bg ui-text min-h-screen flex flex-col spa-view-active">
      <header class="ui-bg ui-border-subtle border-b">
        <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-6">
          <a
            href="./"
            data-spa-link="home"
            class="ui-muted hover:text-white inline-flex items-center gap-2 min-h-[44px] text-xs sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md whitespace-nowrap shrink-0"
          >
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 12H5m6-6l-6 6 6 6" />
            </svg>
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
        <section class="ui-border-subtle border-b">
          <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
            <p class="ui-muted text-[11px] font-medium uppercase tracking-[0.26em]">
              Monochrome Archive
            </p>
            <h1 class="ui-text mt-3 font-serif text-4xl sm:text-5xl font-normal tracking-tight text-balance">
              Through the Lens
            </h1>
            <p class="ui-muted mt-3 text-sm sm:text-base max-w-xl leading-relaxed">
              Sailing through life, capturing its beauty — open waters, quiet shores, and architectural geometry in black and white.
            </p>
          </div>
        </section>

        <section aria-labelledby="archive-heading">
          <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
            <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div role="tablist" aria-label="Filter photographs by category" class="flex flex-wrap items-center gap-2">
                ${categories
                  .map(
                    (cat, idx) => `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    data-gallery-filter="${escapeHtml(cat)}"
                    class="min-h-[40px] px-4 py-2 text-xs font-medium rounded-full ${
                      idx === 0 ? 'ui-tab-active' : 'ui-tab-idle'
                    } transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                  >
                    ${escapeHtml(cat)}
                  </button>`
                  )
                  .join('')}
              </div>

              <p id="archive-count" class="ui-muted text-xs tabular-nums">${String(GALLERY_PHOTOS.length).padStart(2, '0')} Frames</p>
            </div>

            <h2 id="archive-heading" class="sr-only">Photography Collection</h2>
            <div id="archive-grid" class="columns-1 sm:columns-2 lg:columns-3 gap-6"></div>
          </div>
        </section>
      </main>

      <footer class="ui-bg ui-border-subtle border-t">
        <div class="ui-muted max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6 flex items-center justify-center text-center text-xs">
          <p>${escapeHtml(SITE_CONFIG.footerText)}</p>
        </div>
      </footer>
    </div>
  `;

  const grid = container.querySelector('#archive-grid');
  const tabs = container.querySelectorAll('[data-gallery-filter]');
  const countEl = container.querySelector('#archive-count');
  let activeCategory = 'All';
  let filteredPhotos = [...GALLERY_PHOTOS];

  function renderGrid() {
    if (!grid) return;
    filteredPhotos =
      activeCategory === 'All'
        ? [...GALLERY_PHOTOS]
        : GALLERY_PHOTOS.filter((p) => p.category === activeCategory);

    if (countEl) {
      countEl.textContent = `${String(filteredPhotos.length).padStart(2, '0')} ${filteredPhotos.length === 1 ? 'Frame' : 'Frames'}`;
    }

    grid.innerHTML = '';

    if (filteredPhotos.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'py-12 text-center text-sm text-neutral-400';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'No photographs found in this category yet.';
      grid.appendChild(empty);
      return;
    }

    filteredPhotos.forEach((photo, idx) => {
      const card = document.createElement('article');
      card.className = 'break-inside-avoid mb-6 flex flex-col gap-3';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'img-shimmer ui-border group relative block w-full min-h-[160px] overflow-hidden rounded-xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] cursor-pointer';
      btn.setAttribute('aria-label', `Inspect photograph: ${photo.title}`);

      const img = document.createElement('img');
      img.alt = photo.alt;
      img.loading = idx < 6 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.className = 'w-full h-auto block grayscale contrast-110 group-hover:scale-[1.03]';

      bindImageShimmer(
        img,
        btn,
        () => {
          img.replaceWith(createFallbackTile(photo.title));
        },
        optimizeImageUrl(photo.src, 720, 78),
        {
          srcset: buildImageSrcSet(photo.src, [480, 720, 1080], 78),
          sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw',
          fetchPriority: idx < 2 ? 'high' : idx < 6 ? 'auto' : 'low',
        }
      );

      const scrim = document.createElement('div');
      scrim.setAttribute('aria-hidden', 'true');
      scrim.className =
        'absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end p-4';

      const prompt = document.createElement('span');
      prompt.className = 'text-xs font-medium text-white tracking-wide';
      prompt.textContent = 'View Frame';
      scrim.appendChild(prompt);

      btn.append(img, scrim);
      btn.addEventListener('click', () => inspectPhoto(filteredPhotos, idx));

      const caption = document.createElement('div');
      caption.className = 'px-0.5 space-y-1';

      const heading = document.createElement('h2');
      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className =
        'ui-text block w-full text-left font-serif text-lg leading-snug hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md cursor-pointer';
      titleBtn.textContent = photo.title;
      titleBtn.setAttribute('aria-label', `Inspect photograph: ${photo.title}`);
      titleBtn.addEventListener('click', () => inspectPhoto(filteredPhotos, idx));
      heading.appendChild(titleBtn);

      const meta = document.createElement('p');
      meta.className = 'ui-muted text-xs';
      meta.textContent = [photo.category, photo.location, photo.year].filter(Boolean).join(' · ');

      const exif = document.createElement('p');
      exif.className = 'text-[11px] tabular-nums text-neutral-500';
      exif.textContent = photo.exif || '';

      caption.append(heading, meta, exif);
      card.append(btn, caption);
      grid.appendChild(card);
    });
  }

  function inspectPhoto(photoList, idx) {
    openLightbox(photoList, idx, {
      onNavigate: (photo) => {
        if (!photo) return;
        const photoCode = getItemNumericId(GALLERY_PHOTOS, photo);
        const targetHash = `#id-${photoCode}`;
        if (window.location.hash !== targetHash) {
          window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${window.location.search}${targetHash}`
          );
        }
        document.title = `${photo.title} — Gallery · Jahidul Islam Jihad`;
      },
      onClose: () => {
        if (window.location.hash) {
          window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${window.location.search}`
          );
        }
        document.title = 'Gallery — Jahidul Islam Jihad';
      },
    });
  }

  function openPhotoFromHash() {
    const rawHash = window.location.hash.replace(/^#/, '').trim();
    if (!rawHash) return;
    const matchedIdx = GALLERY_PHOTOS.findIndex((p, idx) =>
      matchesItemHash(GALLERY_PHOTOS, p, idx, rawHash)
    );
    if (matchedIdx !== -1) {
      inspectPhoto(GALLERY_PHOTOS, matchedIdx);
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.getAttribute('data-gallery-filter') || 'All';
      tabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.setAttribute('aria-selected', String(isSelected));
        btn.className = isSelected
          ? 'min-h-[40px] px-4 py-2 text-xs font-medium rounded-full ui-tab-active transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer'
          : 'min-h-[40px] px-4 py-2 text-xs font-medium rounded-full ui-tab-idle transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer';
      });
      renderGrid();
    });
  });

  renderGrid();
  openPhotoFromHash();
  window.addEventListener('hashchange', openPhotoFromHash);

  return () => {
    window.removeEventListener('hashchange', openPhotoFromHash);
  };
}
