import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

rmSync('dist', {recursive: true, force: true});
cpSync('public', 'dist', {recursive: true});

// This host redirects ordinary .html URLs, but serves filenames containing
// multiple dots directly. Use direct-file aliases for links with query data
// so booking previews and AI project/filter parameters survive hosting.
function preparePages(directory) {
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      preparePages(file);
    } else if (/\.(html|js|css)$/.test(entry.name)) {
      const original = readFileSync(file, 'utf8');
      const html = original.replace(/\.html\?/g, '.static.html?');
      if (html !== original) writeFileSync(file, html);
      if (entry.name.endsWith('.html')) {
        writeFileSync(file.slice(0, -5) + '.static.html', html);
      }
    }
  }
}
preparePages('dist');
console.log('Built Pan Fang portfolio with direct-file page aliases.');
