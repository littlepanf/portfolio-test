(() => {
  const nav = document.querySelector('[data-case-navigation]');
  if (!nav) return;
  const items = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link,
    target: document.getElementById(decodeURIComponent(link.hash.slice(1)))
  })).filter(item => item.target);
  if (!items.length) return;
  items.forEach(({link}) => {
    link.dataset.caseLink = '';
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });

  function select(current) {
    items.forEach(item => {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }

  let scheduled = false;
  let pendingAnchor = null;
  function alignAnchorAfterLayoutChange() {
    if (!pendingAnchor) return;
    const absoluteTop = pendingAnchor.item.target.getBoundingClientRect().top + scrollY;
    if (Math.abs(absoluteTop - pendingAnchor.top) <= 2) return;
    pendingAnchor.top = absoluteTop;
    pendingAnchor.item.target.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  function update() {
    alignAnchorAfterLayoutChange();
    let current = items[0];
    const threshold = 140;
    items.forEach(item => {
      if (item.target.getBoundingClientRect().top <= threshold) current = item;
    });
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = items.at(-1);
    select(current);
    scheduled = false;
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  items.forEach(item => item.link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    pendingAnchor = {item, top: item.target.getBoundingClientRect().top + scrollY};
    select(item);
  }));
  // Keep an explicitly chosen chapter aligned while above-the-fold artwork settles.
  // Any deliberate user input hands scrolling straight back to the visitor.
  const releaseAnchor = () => {pendingAnchor = null;};
  addEventListener('wheel', releaseAnchor, {passive: true});
  addEventListener('touchstart', releaseAnchor, {passive: true});
  addEventListener('pointerdown', releaseAnchor, {passive: true});
  addEventListener('keydown', releaseAnchor);
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  addEventListener('pageshow', schedule);
  addEventListener('pagehide', releaseAnchor);
  addEventListener('hashchange', () => {
    if (pendingAnchor && pendingAnchor.item.link.hash !== location.hash) releaseAnchor();
    schedule();
  });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.querySelector('main') || document.body);
  update();
})();
