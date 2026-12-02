import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
rmSync('dist', {recursive: true, force: true});
cpSync('public', 'dist', {recursive: true});

// Serve hosts that normalize page.html?query to page/?query as well as
// the original HTML paths. Restore the original document URL before its
// scripts run so relative assets, existing base tags and anchors keep working.
function addPageAliases(directory, prefix = '') {
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    const relative = prefix + entry.name;
    if (entry.isDirectory()) {
      addPageAliases(join(directory, entry.name), relative + '/');
    } else if (entry.name.endsWith('.html') && entry.name !== 'index.html') {
      const target = join('dist', relative.slice(0, -5), 'index.html');
      if (existsSync(target)) throw new Error('Page alias already exists: ' + target);
      const originalUrl = '/' + relative;
      const html = readFileSync(join(directory, entry.name), 'utf8');
      const existingBase = html.match(/<base\b[^>]*href=["']([^"']*)["'][^>]*>/i);
      const baseUrl = new URL(existingBase ? existingBase[1] : originalUrl,
        'https://portfolio.invalid' + originalUrl);
      const baseHref = baseUrl.pathname + baseUrl.search + baseUrl.hash;
      // A static base also gives the browser's speculative asset loader the
      // correct paths before it executes the URL-restoring script.
      const restoreUrl = '<base href="' + baseHref.replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '">' +
        '<script>history.replaceState(history.state,"",' + JSON.stringify(originalUrl) +
        '+location.search+location.hash);' +
        (existingBase ? '' : 'document.querySelector("base").remove();') + '</script>';
      const insertionPoint = /<head\b[^>]*>/i.test(html) ? /<head\b[^>]*>/i : /<html\b[^>]*>/i;
      if (!insertionPoint.test(html)) throw new Error('Missing document root: ' + relative);
      mkdirSync(dirname(target), {recursive: true});
      writeFileSync(target, html.replace(/<base\b[^>]*>/gi, '').replace(insertionPoint, match => match + restoreUrl));
    }
  }
}
addPageAliases('public');
console.log('Built Pan Fang portfolio with compatible page URLs.');
