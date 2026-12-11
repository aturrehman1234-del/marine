// Great Vibes is only used for short decorative strings (name + signature).
// Subsetting it to the glyphs actually rendered cuts ~42KB down to a few KB.
import subsetFont from 'subset-font';
import { readFile, writeFile } from 'node:fs/promises';

const src = 'src/fonts/greatvibes-normal-400.woff2';
const chars =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz .,\'’!?-—&❤️✝0123456789';
const buf = await readFile(src);
const out = await subsetFont(buf, chars, { targetFormat: 'woff2' });
await writeFile('src/fonts/greatvibes-subset.woff2', out);
console.log('greatvibes subset:', (out.length / 1024).toFixed(1) + 'KB (was ' + (buf.length / 1024).toFixed(1) + 'KB)');

// Rewrite fonts.css to point at the subset for the display family.
const css = await readFile('src/fonts/fonts.css', 'utf8');
await writeFile(
  'src/fonts/fonts.css',
  css.replace(/url\('\.\/greatvibes-normal-400\.woff2'\)/, "url('./greatvibes-subset.woff2')"),
);
