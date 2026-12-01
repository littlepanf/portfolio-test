import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('dist', {recursive: true});
for (const file of ['index.html', 'preview.webp']) copyFileSync(file, `dist/${file}`);
console.log('Built portfolio image loading test.');
