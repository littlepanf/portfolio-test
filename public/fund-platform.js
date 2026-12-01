const viewer = document.querySelector('#fund-viewer');
const image = document.querySelector('#viewer-img');
const stage = viewer.querySelector('.viewer-stage');
const fullButton = document.querySelector('#viewer-full');
const sizeButton = document.querySelector('#viewer-size');
let trigger = null;

function resetPosition() {
  stage.scrollTo(0, 0);
}

document.querySelectorAll('[data-image]').forEach(button => {
  button.addEventListener('click', () => {
    trigger = button;
    image.src = button.dataset.image;
    image.alt = button.dataset.title;
    document.querySelector('#viewer-title').textContent = button.dataset.title;
    fullButton.setAttribute('aria-pressed', 'false');
    fullButton.textContent = '完整页面';
    fullButton.hidden = !button.dataset.full;
    sizeButton.setAttribute('aria-pressed', 'false');
    sizeButton.textContent = '原始尺寸';
    stage.classList.remove('original-size');
    viewer.showModal();
    document.body.classList.add('viewer-open');
    resetPosition();
    document.querySelector('#viewer-close').focus();
  });
});

fullButton.addEventListener('click', () => {
  const full = fullButton.getAttribute('aria-pressed') !== 'true';
  fullButton.setAttribute('aria-pressed', String(full));
  fullButton.textContent = full ? '返回局部' : '完整页面';
  image.src = full ? trigger.dataset.full : trigger.dataset.image;
  resetPosition();
});

sizeButton.addEventListener('click', () => {
  const original = stage.classList.toggle('original-size');
  sizeButton.setAttribute('aria-pressed', String(original));
  sizeButton.textContent = original ? '适应宽度' : '原始尺寸';
  resetPosition();
});

document.querySelector('#viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  document.body.classList.remove('viewer-open');
  if (trigger?.isConnected) trigger.focus({preventScroll: true});
});
