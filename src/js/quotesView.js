import { ALL_QUOTES, SITE_CONFIG } from './data.js';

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

export function renderQuotesView(container) {
  const themes = ['All', ...new Set(ALL_QUOTES.map((q) => q.theme).filter(Boolean))];
  const firstQuote = ALL_QUOTES[0];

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
              Collected Lines
            </p>
            <h1 class="ui-text mt-3 font-serif text-4xl sm:text-5xl font-normal tracking-tight text-balance">
              Quiet Bearings
            </h1>
            <p class="ui-muted mt-3 text-sm sm:text-base max-w-xl leading-relaxed">
              Notes kept between long ocean passages, still harbors, and moments seen in black and white.
            </p>
          </div>
        </section>

        <section aria-label="Featured auto-scrolling quote" class="ui-surface ui-border-subtle border-b">
          <div
            id="spotlight-carousel"
            class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16 flex flex-col gap-8"
          >
            <div class="flex flex-wrap items-center justify-between gap-4">
              <p id="spotlight-context" class="ui-muted text-xs tracking-wide">
                ${firstQuote ? `${escapeHtml(firstQuote.theme)} &middot; ${escapeHtml(firstQuote.context)}` : ''}
              </p>
              <div class="flex items-center gap-3">
                <span id="spotlight-index" class="text-xs font-medium tracking-widest tabular-nums text-neutral-300">
                  ${formatQuoteIndex(0, ALL_QUOTES.length)}
                </span>
                <button
                  id="spotlight-toggle"
                  type="button"
                  aria-pressed="false"
                  class="ui-outline-btn min-h-[40px] px-4 py-1.5 rounded-full border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  Pause Auto-Scroll
                </button>
              </div>
            </div>

            <div class="flex items-start gap-2.5 sm:gap-4 max-w-4xl">
              <span aria-hidden="true" class="font-serif text-4xl sm:text-6xl leading-none text-neutral-500 select-none -mt-1 sm:-mt-2">
                &ldquo;
              </span>
              <blockquote
                id="spotlight-quote"
                aria-live="polite"
                class="quote-stage ui-text font-serif text-xl sm:text-4xl leading-snug whitespace-pre-line min-h-[7rem]"
              >${escapeHtml(firstQuote?.text || '')}</blockquote>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div class="w-32 sm:w-48 h-px bg-white/15 overflow-hidden rounded-full" aria-hidden="true">
                <div id="spotlight-progress" class="ui-progress-fill h-full transition-all duration-300" style="width: ${ALL_QUOTES.length ? 100 / ALL_QUOTES.length : 100}%"></div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  id="spotlight-prev"
                  type="button"
                  aria-label="Previous featured quote"
                  class="ui-border inline-flex items-center justify-center w-11 h-11 rounded-full border text-neutral-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  id="spotlight-next"
                  type="button"
                  aria-label="Next featured quote"
                  class="ui-border inline-flex items-center justify-center w-11 h-11 rounded-full border text-neutral-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="anthology-heading">
          <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-16">
            <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div role="tablist" aria-label="Filter quotes by theme" class="flex flex-wrap items-center gap-2">
                ${themes
                  .map(
                    (theme, idx) => `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    data-quote-filter="${escapeHtml(theme)}"
                    class="min-h-[40px] px-4 py-2 text-xs font-medium rounded-full ${
                      idx === 0 ? 'ui-tab-active' : 'ui-tab-idle'
                    } transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                  >
                    ${escapeHtml(theme)}
                  </button>`
                  )
                  .join('')}
              </div>

              <p id="quotes-count" class="ui-muted text-xs tabular-nums">${String(ALL_QUOTES.length).padStart(2, '0')} Reflections</p>
            </div>

            <h2 id="anthology-heading" class="sr-only">Complete Quote Anthology</h2>
            <div id="quotes-grid" class="grid grid-cols-1 md:grid-cols-2 gap-5"></div>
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

  // Setup Spotlight Auto-Scroll
  const spotlightContainer = container.querySelector('#spotlight-carousel');
  const quoteEl = container.querySelector('#spotlight-quote');
  const contextEl = container.querySelector('#spotlight-context');
  const indexEl = container.querySelector('#spotlight-index');
  const progressBar = container.querySelector('#spotlight-progress');
  const prevBtn = container.querySelector('#spotlight-prev');
  const nextBtn = container.querySelector('#spotlight-next');
  const toggleBtn = container.querySelector('#spotlight-toggle');

  let current = 0;
  let isPlaying = true;
  let isHovered = false;
  let timerId = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateSpotlight(nextIdx) {
    if (!ALL_QUOTES.length) return;
    current = (nextIdx + ALL_QUOTES.length) % ALL_QUOTES.length;
    const item = ALL_QUOTES[current];

    const applyUpdate = () => {
      if (!quoteEl || !indexEl) return;
      quoteEl.textContent = item.text;
      if (contextEl) contextEl.textContent = `${item.theme} · ${item.context}`;
      indexEl.textContent = formatQuoteIndex(current, ALL_QUOTES.length);
      if (progressBar) {
        progressBar.style.width = `${((current + 1) / ALL_QUOTES.length) * 100}%`;
      }
    };

    if (prefersReducedMotion || !quoteEl) {
      applyUpdate();
      return;
    }

    quoteEl.classList.add('is-fading');
    window.setTimeout(() => {
      applyUpdate();
      quoteEl.classList.remove('is-fading');
    }, 240);
  }

  function startTimer() {
    if (timerId !== null) window.clearInterval(timerId);
    if (prefersReducedMotion || ALL_QUOTES.length <= 1) return;
    timerId = window.setInterval(() => {
      if (isPlaying && !isHovered) {
        updateSpotlight(current + 1);
      }
    }, 4500);
  }

  prevBtn?.addEventListener('click', () => {
    updateSpotlight(current - 1);
    startTimer();
  });

  nextBtn?.addEventListener('click', () => {
    updateSpotlight(current + 1);
    startTimer();
  });

  toggleBtn?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    toggleBtn.textContent = isPlaying ? 'Pause Auto-Scroll' : 'Resume Auto-Scroll';
    toggleBtn.setAttribute('aria-pressed', String(!isPlaying));
  });

  spotlightContainer?.addEventListener('mouseenter', () => {
    isHovered = true;
  });
  spotlightContainer?.addEventListener('mouseleave', () => {
    isHovered = false;
  });
  spotlightContainer?.addEventListener('focusin', () => {
    isHovered = true;
  });
  spotlightContainer?.addEventListener('focusout', () => {
    isHovered = false;
  });

  updateSpotlight(0);
  startTimer();

  // Setup Anthology Grid & Filter Tabs
  const grid = container.querySelector('#quotes-grid');
  const tabs = container.querySelectorAll('[data-quote-filter]');
  const countLabel = container.querySelector('#quotes-count');
  let activeTheme = 'All';

  function renderGrid() {
    if (!grid) return;
    const items = activeTheme === 'All' ? ALL_QUOTES : ALL_QUOTES.filter((q) => q.theme === activeTheme);
    if (countLabel) {
      countLabel.textContent = `${String(items.length).padStart(2, '0')} ${items.length === 1 ? 'Reflection' : 'Reflections'}`;
    }

    grid.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'py-12 text-center text-sm text-neutral-400';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'No reflections found for this theme yet.';
      grid.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const globalIdx = ALL_QUOTES.indexOf(item);
      const card = document.createElement('article');
      card.className =
        'ui-card ui-border flex flex-col justify-between gap-6 p-6 sm:p-8 rounded-2xl border transition-colors hover:border-white/25';

      const top = document.createElement('div');
      top.className = 'space-y-4';

      const meta = document.createElement('div');
      meta.className = 'ui-muted flex items-center justify-between gap-3 text-xs';

      const themeText = document.createElement('span');
      themeText.textContent = `${item.theme} · ${item.context}`;

      const numText = document.createElement('span');
      numText.className = 'tabular-nums tracking-widest shrink-0 whitespace-nowrap';
      numText.textContent = formatQuoteIndex(globalIdx === -1 ? 0 : globalIdx, ALL_QUOTES.length);

      meta.append(themeText, numText);

      const blockquote = document.createElement('blockquote');
      blockquote.className = 'ui-text font-serif text-xl sm:text-2xl leading-snug whitespace-pre-line';
      blockquote.textContent = `“${item.text}”`;

      top.append(meta, blockquote);

      const bottom = document.createElement('div');
      bottom.className = 'ui-border pt-4 border-t flex items-center justify-between gap-4';

      const sig = document.createElement('span');
      sig.className = 'font-serif italic text-sm text-neutral-300';
      sig.textContent = `— ${item.attribution}`;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className =
        'ui-outline-btn min-h-[40px] px-4 py-1.5 rounded-full border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer';
      copyBtn.textContent = 'Copy Quote';
      copyBtn.setAttribute('aria-label', `Copy quote: ${item.text.replace(/\n/g, ' ')}`);

      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(`"${item.text.replace(/\n/g, ' ')}" — Jahidul Islam Jihad`);
          copyBtn.textContent = 'Copied';
          window.setTimeout(() => {
            copyBtn.textContent = 'Copy Quote';
          }, 1800);
        } catch {
          copyBtn.textContent = 'Selected';
        }
      });

      bottom.append(sig, copyBtn);
      card.append(top, bottom);
      grid.appendChild(card);
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeTheme = tab.getAttribute('data-quote-filter') || 'All';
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

  // Return cleanup function for SPA route changes
  return () => {
    if (timerId !== null) window.clearInterval(timerId);
  };
}
