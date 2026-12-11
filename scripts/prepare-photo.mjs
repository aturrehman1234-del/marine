// One-time asset pipeline for the uploaded memory photograph.
// Uses sharp only at build time; the shipped site is a static image set.
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const SRC =
  process.argv[2] ??
  'C:/Users/REHMIN/AppData/Local/Packages/5319275A.WhatsAppDesktop_cv1g1gvanyjgm/LocalState/sessions/C27631FD1B10098A7133709E7A632695C5DD55D8/transfers/2026-49/WhatsApp Image 2026-12-06 at 2.43.18 PM.jpeg';

const OUT = path.resolve('public/memory');
await mkdir(OUT, { recursive: true });

const meta = await sharp(SRC).metadata();
console.log('source:', meta.width + 'x' + meta.height, meta.format, Math.round((await stat(SRC)).size / 1024) + 'KB');

const kb = async (p) => Math.round((await stat(p)).size / 1024) + 'KB';

// Sizes: one for the letter (max 760px CSS width) and one for the lightbox.
const widths = [720, 1400];
const results = [];

for (const w of widths) {
  const base = sharp(SRC).rotate().resize({ width: w, withoutEnlargement: true });

  const webp = path.join(OUT, `memory-${w}.webp`);
  const avif = path.join(OUT, `memory-${w}.avif`);
  const jpg = path.join(OUT, `memory-${w}.jpg`);

  await base.clone().webp({ quality: 82, effort: 5 }).toFile(webp);
  await base.clone().avif({ quality: 52, effort: 5 }).toFile(avif);
  await base.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(jpg);

  const outMeta = await sharp(webp).metadata();
  results.push({ w, height: outMeta.height, webp: await kb(webp), avif: await kb(avif), jpg: await kb(jpg) });
}

// Low-quality image placeholder (inlined as a data URI so the frame never flashes empty).
const lqip = await sharp(SRC).rotate().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
console.log('lqip bytes:', lqip.length);
console.log('data:image/webp;base64,' + lqip.toString('base64'));

console.table(results);
