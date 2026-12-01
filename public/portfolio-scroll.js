(() => {
  const makeRegion = (el, label) => {
    el.classList.add('pf-screenshot-scroll');
    el.tabIndex = 0;
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', label);
  };

  function wrapButton(button, className, label) {
    if (!button || button.parentElement.classList.contains(className)) return;
    const region = document.createElement('div');
    region.className = className;
    makeRegion(region, label);
    button.before(region);
    region.append(button);
  }

  wrapButton(document.querySelector('.ep-entry-image'), 'pf-entry-scroll', '企业详情原稿，可上下滚动；点击图片可放大');
  wrapButton(document.querySelector('.inst-dual-pc > .image-button'), 'pf-workbench-scroll', '机构版工作台原稿，可上下滚动；点击图片可放大');

  document.querySelectorAll('.inst-phone-window,.inst-management-preview,.inst-scroll-shot').forEach(el => {
    makeRegion(el, el.getAttribute('aria-label') || '界面原稿，可上下滚动；点击图片可放大');
  });

  document.querySelectorAll('.inst-approved-page .mobile-window').forEach(frame => {
    const button = frame.querySelector(':scope > .image-button');
    const img = button?.querySelector('img');
    if (!img) return;
    const check = () => {
      if (frame.querySelector('.pf-phone-scroll')) return;
      const width = img.naturalWidth || Number(img.getAttribute('width'));
      const height = img.naturalHeight || Number(img.getAttribute('height'));
      if (!width || frame.clientWidth * height / width <= frame.clientHeight + 8) return;
      wrapButton(button, 'pf-phone-scroll', (img.alt || '移动端界面') + '，可上下滚动；点击图片可放大');
      const safe = frame.querySelector('.screen-bottom');
      if (safe) button.parentElement.style.setProperty('--screenshot-safe-bottom', getComputedStyle(safe).height);
    };
    img.addEventListener('load', check, {once:true});
    check();
  });

  // These frames are static interface previews; only their native scrolling is enabled.
  document.querySelectorAll('.cend-main .preview iframe').forEach(frame => {
    const enable = () => {
      const doc = frame.contentDocument;
      if (!doc?.head || doc.getElementById('portfolio-preview-scroll')) return;
      const style = doc.createElement('style');
      style.id = 'portfolio-preview-scroll';
      style.textContent = '.screen .app-scroll{overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:#a8b9a0 transparent}.screen .app-scroll::-webkit-scrollbar{display:block;width:4px}.screen .app-scroll::-webkit-scrollbar-thumb{background:#a8b9a0;border-radius:4px}.screen .app-scroll:focus-visible{outline:2px solid #527747;outline-offset:-3px}';
      doc.head.append(style);
      doc.querySelectorAll('.app-scroll').forEach(el => {
        el.tabIndex = 0;
        el.setAttribute('role','region');
        el.setAttribute('aria-label', frame.title + '，可上下滚动');
      });
    };
    frame.tabIndex = 0;
    frame.addEventListener('load', enable);
    enable();
  });
})();
