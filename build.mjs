import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { createHash } from 'node:crypto';

const imageAssets = JSON.parse(readFileSync('public/image-variants/manifest.json', 'utf8'));
const imageCrops = JSON.parse(readFileSync('public/image-variants/crops.json', 'utf8'));
const imageLayout = JSON.parse(readFileSync('image-layout.json', 'utf8'));
const fallback = item => [...item.variants].reverse().find(v => v.width <= 1280) || item.variants[0];
const runtimeAssets = Object.fromEntries(Object.entries(imageAssets).map(([key, item]) => [key, {
  variants: item.variants.map(({width, path}) => ({width, path})), fallback: fallback(item).path
}]));
const runtime = 'window.PF_IMAGE_ASSETS=' + JSON.stringify(runtimeAssets) + ';\n' + readFileSync('public/image-loading.js', 'utf8');
const runtimeName = 'image-loading-' + createHash('sha256').update(runtime).digest('hex').slice(0, 12) + '.js';

rmSync('dist', {recursive: true, force: true});
cpSync('public', 'dist', {recursive: true});
writeFileSync(join('dist', runtimeName), runtime);

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}
function attribute(tag, name) {
  const match = tag.match(new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
  return match ? (match[1] ?? match[2]) : null;
}
function setAttribute(tag, name, value) {
  tag = tag.replace(new RegExp('\\s' + name + '\\s*=\\s*(?:"[^"]*"|\'[^\']*\')', 'gi'), '');
  return tag.replace(/\/?>$/, ending => ' ' + name + '="' + escapeAttribute(value) + '"' + ending);
}
function keyFor(source, page) {
  if (!source || /^(?:[a-z]+:|\/\/|#)/i.test(source)) return null;
  const file = decodeURIComponent(source.split(/[?#]/)[0]);
  return file.startsWith('/') ? file.slice(1) : posix.normalize(posix.join(posix.dirname(page), file));
}
function prepareImages(html, page) {
  let index = -1;
  html = html.replace(/<img\b[^>]*>/gi, tag => {
    index++;
    const source = attribute(tag, 'src');
    const item = imageAssets[keyFor(source, page)];
    if (!item) return tag;
    const measured = imageLayout[page]?.[index];
    const sizes = measured?.src === source ? measured.sizes : '(max-width:700px) 90vw, 70vw';
    const set = item.variants.map(v => '/' + v.path + ' ' + v.width + 'w').join(', ');
    tag = setAttribute(tag, 'data-pf-original', source);
    tag = setAttribute(tag, 'srcset', set);
    tag = setAttribute(tag, 'sizes', sizes);
    tag = setAttribute(tag, 'src', '/' + fallback(item).path);
    // Preserve authored CSS sizing. Injecting a height attribute turns a
    // width-only responsive image into a fixed-height, stretched image.
    const reserveRatio = !attribute(tag, 'width') || !attribute(tag, 'height');
    tag = setAttribute(tag, 'decoding', 'async');
    tag = setAttribute(tag, 'data-pf-preview', '');
    const style = attribute(tag, 'style') || '';
    tag = setAttribute(tag, 'style', style + (style && !style.endsWith(';') ? ';' : '') + '--pf-preview:url(' + item.placeholder + ')' +
      (reserveRatio ? ';aspect-ratio:auto ' + item.width + ' / ' + item.height : ''));
    if (page === 'index.html') {
      tag = setAttribute(tag, 'loading', 'eager');
      tag = setAttribute(tag, 'fetchpriority', index === 0 ? 'high' : 'low');
    } else if (!attribute(tag, 'loading')) {
      tag = setAttribute(tag, 'loading', index < 2 ? 'eager' : 'lazy');
    }
    return tag;
  });
  // Export each SVG crop at its source pixel density, so large characters and
  // cropped UI controls stay sharp without downloading an entire sprite sheet.
  html = html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, block => {
    const images = [...block.matchAll(/<image\b[^>]*>/gi)];
    if (images.length !== 1) return block;
    const tag = images[0][0];
    const svgTag = block.slice(0, block.indexOf('>') + 1);
    const source = attribute(tag, 'href');
    const viewBox = attribute(svgTag, 'viewBox');
    const numbers = viewBox?.trim().split(/[\s,]+/).map(Number);
    if (!numbers || numbers.length !== 4) return block;
    const key = [keyFor(source, page), numbers.join(','),
      Number(attribute(tag, 'width')), Number(attribute(tag, 'height')),
      Number(attribute(tag, 'x') || 0), Number(attribute(tag, 'y') || 0)].join('|');
    const crop = imageCrops[key];
    if (!crop) return block;
    let replacement = setAttribute(tag, 'data-pf-original', source);
    replacement = setAttribute(replacement, 'href', '/' + crop.path);
    for (const [name, value] of Object.entries({x:numbers[0], y:numbers[1], width:numbers[2], height:numbers[3], preserveAspectRatio:'none'})) {
      replacement = setAttribute(replacement, name, value);
    }
    return block.replace(tag, replacement);
  });
  const support = '<style>img[data-pf-preview]{background-image:var(--pf-preview);background-size:100% 100%;background-repeat:no-repeat}</style>' +
    '<script defer src="/' + runtimeName + '"></script>';
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, support + '</head>');
  return html.replace(/<meta\b[^>]*charset[^>]*>/i, tag => tag + support);
}

// Ordinary .html URLs redirect on this host; multi-dot aliases preserve query
// data without redirecting. Keep this compatibility for previews and AI flows.
function preparePages(directory, prefix = '') {
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    const file = join(directory, entry.name);
    const relative = prefix + entry.name;
    if (entry.isDirectory()) {
      preparePages(file, relative + '/');
    } else if (/\.(html|js|css)$/.test(entry.name) && entry.name !== runtimeName) {
      const original = readFileSync(file, 'utf8');
      let result = original.replace(/\.html\?/g, '.static.html?');
      if (entry.name.endsWith('.html')) result = prepareImages(result, relative);
      if (result !== original) writeFileSync(file, result);
      if (entry.name.endsWith('.html')) writeFileSync(file.slice(0, -5) + '.static.html', result);
    }
  }
}
preparePages('dist');
console.log('Built portfolio with responsive images, preview placeholders and compatible page URLs.');
