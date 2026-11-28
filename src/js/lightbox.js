import { bindImageShimmer, createFallbackTile } from './shimmer.js';
import { optimizeImageUrl, buildImageSrcSet } from './data.js';

let initialized = false;
let activePhotos = [];
let activeIndex = -1;
let lastFocusedEl = null;
let onNavigateCallback = null;
let onCloseCallback = null;
const preloadedLightboxUrls = new Set();

function preloadAdjacentPhotos(currentIdx) {
  if (!Array.isArray(activePhotos) || activePhotos.length <= 1) return;
  const targets = [
    (currentIdx + 1) % activePhotos.length,
    (currentIdx - 1 + activePhotos.length) % activePhotos.length,
  ];
  targets.forEach((idx) => {
    const rawSrc = activePhotos[idx]?.src;
    const src = optimizeImageUrl(rawSrc, 1600, 84);
    if (!src || preloadedLightboxUrls.has(src)) return;
    preloadedLightboxUrls.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.src = src;
  });
}

function ensureLightboxDom() {
  let modal = document.getElementById('lightbox-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'lightbox-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'lightbox-title');
  modal.className =
    'hidden fixed inset-0 z-50 items-center justify-center bg-black/92 backdrop-blur-sm p-3 sm:p-8';

  modal.innerHTML = `
    <div id="lightbox-card" class="ui-surface ui-border relative w-full max-w-5xl max-h-[92vh] overflow-y-auto overscroll-contain border rounded-2xl shadow-2xl flex flex-col lg:grid lg:grid-cols-12">
      <div class="sticky top-0 z-30 h-0 overflow-visible flex justify-end pt-3 pr-3 pointer-events-none lg:absolute lg:top-0 lg:right-0 lg:left-0">
        <button
          id="lightbox-close"
          type="button"
          aria-label="Close photograph viewer"
          class="pointer-events-auto inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/80 text-white border border-white/15 hover:bg-white hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer shrink-0"
        >
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div id="lightbox-img-wrap" class="img-shimmer relative shrink-0 lg:shrink lg:col-span-8 bg-black rounded-t-2xl lg:rounded-t-none lg:rounded-l-2xl flex items-center justify-center min-h-[240px] sm:min-h-[360px] lg:min-h-[460px] xl:min-h-[540px] select-none">
        <img
          id="lightbox-image"
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          class="max-w-full max-h-[52vh] lg:max-h-[68vh] w-auto h-auto object-contain grayscale contrast-110"
        />

        <button
          id="lightbox-prev"
          type="button"
          aria-label="Previous photograph"
          class="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 text-white border border-white/15 hover:bg-white hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
        >
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <button
          id="lightbox-next"
          type="button"
          aria-label="Next photograph"
          class="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 text-white border border-white/15 hover:bg-white hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
        >
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div class="ui-border lg:col-span-4 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6 border-t lg:border-t-0 lg:border-l">
        <div class="space-y-3 sm:space-y-4">
          <p id="lightbox-category" class="ui-muted text-xs tracking-wide"></p>
          <h3 id="lightbox-title" class="ui-text font-serif text-xl sm:text-2xl leading-snug"></h3>
          <p id="lightbox-story" class="text-sm leading-relaxed text-neutral-300"></p>
        </div>
        <div class="ui-border ui-muted space-y-1.5 pt-4 border-t text-xs">
          <p id="lightbox-location" class="ui-text font-medium"></p>
          <p id="lightbox-exif" class="tabular-nums"></p>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  return modal;
}

function renderModal(idx) {
  if (!activePhotos.length) return;
  activeIndex = (idx + activePhotos.length) % activePhotos.length;
  const photo = activePhotos[activeIndex];

  const imgWrap = document.getElementById('lightbox-img-wrap');
  const prevBtn = document.getElementById('lightbox-prev');
  let imgEl = document.getElementById('lightbox-image');

  // Remove any leftover error fallback tile from a previous slide
  imgWrap?.querySelectorAll('[data-lightbox-fallback="true"]').forEach((el) => el.remove());

  if (imgWrap && !imgEl) {
    imgEl = document.createElement('img');
    imgEl.id = 'lightbox-image';
    imgEl.decoding = 'async';
    imgEl.referrerPolicy = 'no-referrer';
    imgEl.className = 'max-w-full max-h-[52vh] lg:max-h-[68vh] w-auto h-auto object-contain grayscale contrast-110';
    imgWrap.insertBefore(imgEl, prevBtn || null);
  }

  const titleEl = document.getElementById('lightbox-title');
  const categoryEl = document.getElementById('lightbox-category');
  const storyEl = document.getElementById('lightbox-story');
  const locationEl = document.getElementById('lightbox-location');
  const exifEl = document.getElementById('lightbox-exif');

  if (imgEl && imgWrap) {
    imgEl.alt = photo.alt || photo.title || '';
    bindImageShimmer(
      imgEl,
      imgWrap,
      () => {
        const fallback = createFallbackTile(photo.title || 'Photograph unavailable');
        fallback.setAttribute('data-lightbox-fallback', 'true');
        fallback.style.minHeight = '240px';
        imgEl.replaceWith(fallback);
      },
      optimizeImageUrl(photo.src, 1600, 84),
      {
        srcset: buildImageSrcSet(photo.src, [900, 1400, 1800], 84),
        sizes: '(max-width: 1023px) 95vw, 62vw',
        fetchPriority: 'high',
      }
    );
  }
  if (titleEl) titleEl.textContent = photo.title || '';
  if (categoryEl) categoryEl.textContent = `${photo.category || ''} · ${photo.year || ''}`;
  if (storyEl) storyEl.textContent = photo.story || '';
  if (locationEl) locationEl.textContent = photo.location || '';
  if (exifEl) exifEl.textContent = photo.exif || '';

  preloadAdjacentPhotos(activeIndex);

  if (typeof onNavigateCallback === 'function') {
    onNavigateCallback(photo, activeIndex);
  }
}

export function initLightbox() {
  const modal = ensureLightboxDom();
  if (initialized) return;
  initialized = true;

  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const imgWrap = document.getElementById('lightbox-img-wrap');

  const close = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    activeIndex = -1;
    if (typeof onCloseCallback === 'function') {
      onCloseCallback();
    }
    onNavigateCallback = null;
    onCloseCallback = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => renderModal(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderModal(activeIndex + 1));

  // Touch swipe navigation on mobile devices
  let touchStartX = 0;
  let touchStartY = 0;
  imgWrap?.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  imgWrap?.addEventListener(
    'touchend',
    (e) => {
      if (activeIndex === -1 || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
          renderModal(activeIndex + 1);
        } else {
          renderModal(activeIndex - 1);
        }
      }
    },
    { passive: true }
  );

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (activeIndex === -1) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') renderModal(activeIndex - 1);
    if (e.key === 'ArrowRight') renderModal(activeIndex + 1);
  });
}

export function openLightbox(photos, idx, options = {}) {
  initLightbox();
  activePhotos = photos;
  lastFocusedEl = document.activeElement;
  onNavigateCallback = typeof options.onNavigate === 'function' ? options.onNavigate : null;
  onCloseCallback = typeof options.onClose === 'function' ? options.onClose : null;
  const modal = document.getElementById('lightbox-modal');
  const modalCard = document.getElementById('lightbox-card');
  const closeBtn = document.getElementById('lightbox-close');
  renderModal(idx);
  modal?.classList.remove('hidden');
  modal?.classList.add('flex');
  modalCard?.scrollTo(0, 0);
  document.body.style.overflow = 'hidden';
  closeBtn?.focus();
}
