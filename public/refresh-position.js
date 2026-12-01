(() => {
  const entry = performance.getEntriesByType('navigation')[0];
  const reloaded = entry ? entry.type === 'reload' : performance.navigation?.type === 1;
  if (!reloaded) return;

  const previousRestoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';

  // A refreshed chapter URL starts from the page opening rather than its old anchor.
  if (location.hash) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  const resetPosition = () => window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  resetPosition();
  window.addEventListener('pageshow', () => {
    resetPosition();
    requestAnimationFrame(() => {
      resetPosition();
      // Subsequent back/forward navigation keeps normal browser restoration.
      history.scrollRestoration = previousRestoration;
    });
  }, {once: true});
})();
