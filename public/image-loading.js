(() => {
  const assets = window.PF_IMAGE_ASSETS || {};
  const pending = new Set();
  const registered = new WeakSet();
  let active = 0;
  let observer;

  function metadata(source) {
    try {
      const url = new URL(source, document.baseURI);
      return url.origin === location.origin ? assets[decodeURIComponent(url.pathname).slice(1)] : null;
    } catch { return null; }
  }
  function clearPreview(image) {
    image.removeAttribute('data-pf-preview');
    image.style.removeProperty('--pf-preview');
  }
  function fit(image) {
    const width = image.getBoundingClientRect().width;
    if (width > 0) image.sizes = Math.ceil(width) + 'px';
  }
  function register(image) {
    if (registered.has(image)) return;
    registered.add(image);
    image.addEventListener('load', () => clearPreview(image));
    image.addEventListener('error', () => {
      if (!image.dataset.pfOriginal || image.dataset.pfFallback) return;
      image.dataset.pfFallback = 'true';
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
      image.src = image.dataset.pfOriginal;
    });
    if (image.complete && image.naturalWidth) clearPreview(image);
    if (image.loading === 'lazy') observer?.observe(image);
  }
  function pump() {
    if (active >= 2 || !pending.size) return;
    const ordered = [...pending].sort((a, b) => {
      const distance = image => {
        const rect = image.getBoundingClientRect();
        return rect.bottom < 0 ? innerHeight - rect.bottom : Math.max(0, rect.top - innerHeight);
      };
      return distance(a) - distance(b);
    });
    for (const image of ordered) {
      if (active >= 2) break;
      pending.delete(image);
      if (!image.isConnected || (image.complete && image.naturalWidth)) continue;
      active++;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        image.removeEventListener('load', done);
        image.removeEventListener('error', done);
        active--;
        pump();
      };
      image.addEventListener('load', done);
      image.addEventListener('error', done);
      image.loading = 'eager';
      if (image.complete && image.naturalWidth) done();
    }
  }
  window.PFImages = {
    set(image, source) {
      const item = metadata(source);
      if (!item) {
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
        image.src = source;
        return;
      }
      image.dataset.pfOriginal = source;
      delete image.dataset.pfFallback;
      fit(image);
      if (!image.sizes) image.sizes = '(max-width:700px) 90vw, 70vw';
      image.srcset = item.variants.map(v => '/' + v.path + ' ' + v.width + 'w').join(', ');
      image.src = '/' + item.fallback;
      image.decoding = 'async';
      register(image);
    }
  };
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        pending.add(entry.target);
      }
      pump();
    }, {rootMargin: '3000px 0px'});
  }
  document.querySelectorAll('img[data-pf-original]').forEach(register);
  let resizePending = false;
  addEventListener('resize', () => {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(() => {
      document.querySelectorAll('img[data-pf-original]').forEach(fit);
      resizePending = false;
    });
  }, {passive: true});
})();
