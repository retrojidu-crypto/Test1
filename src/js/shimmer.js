export function bindImageShimmer(img, wrapper, onFallback, srcUrl, options = {}) {
  if (!img || !wrapper) return;

  let settled = false;
  wrapper.classList.add('img-shimmer');
  wrapper.classList.remove('is-loaded');

  const markLoaded = () => {
    if (settled) return;
    settled = true;
    wrapper.classList.add('is-loaded');
  };

  const handleError = () => {
    if (settled) return;
    settled = true;
    wrapper.classList.add('is-loaded');
    if (typeof onFallback === 'function') {
      onFallback();
    }
  };

  img.addEventListener('load', markLoaded, { once: true });
  img.addEventListener('error', handleError, { once: true });

  if (options.sizes) {
    img.sizes = options.sizes;
  }
  if (options.srcset) {
    img.srcset = options.srcset;
  } else if (img.hasAttribute('srcset')) {
    img.removeAttribute('srcset');
  }
  if (options.fetchPriority) {
    img.fetchPriority = options.fetchPriority;
  }

  if (srcUrl) {
    img.src = srcUrl;
  }

  if (img.complete) {
    if (img.naturalWidth > 0) {
      markLoaded();
    } else if (srcUrl) {
      handleError();
    }
  } else if (typeof img.decode === 'function') {
    img.decode().then(markLoaded).catch(() => {});
  }
}

export function createFallbackTile(titleText) {
  const box = document.createElement('div');
  box.className =
    'ui-card ui-muted w-full h-full flex flex-col items-center justify-center p-4 text-center';
  box.innerHTML = `<svg viewBox="0 0 24 24" class="w-6 h-6 mb-2" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
  const label = document.createElement('span');
  label.className = 'text-xs font-medium';
  label.textContent = titleText;
  box.appendChild(label);
  return box;
}
