document.querySelectorAll('.copy-email').forEach(button => {
  const status = button.parentElement.querySelector('.copy-status');
  const label = button.textContent.trim();
  const originalTitle = button.getAttribute('title');
  let resetTimer;
  let request = 0;

  button.addEventListener('click', async () => {
    const current = ++request;
    clearTimeout(resetTimer);
    if (status) status.textContent = '';
    let copied = false;
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      copied = true;
    } catch {
      // Keep failure visible instead of claiming that copying succeeded.
    }
    if (current !== request) return;
    button.textContent = copied ? '已复制' : '复制失败';
    if (!copied) button.title = '请选中邮箱地址手动复制';
    else if (originalTitle === null) button.removeAttribute('title');
    if (status) status.textContent = copied ? '邮箱地址已复制' : '复制未成功，请选中邮箱地址手动复制';
    resetTimer = setTimeout(() => {
      button.textContent = label;
      if (status) status.textContent = '';
      if (originalTitle === null) button.removeAttribute('title');
      else button.title = originalTitle;
    }, 2000);
  });
});
