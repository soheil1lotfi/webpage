// Makes small WebP versions of every image that src/projects.json uses.
// Run `npm run images` after you add or change a project image.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [480, 960, 1600];
const OUT_DIR = 'public/images/optimized';
const MANIFEST = 'src/optimized-images.json';

const projects = JSON.parse(await readFile('src/projects.json', 'utf8'));
const sources = new Set(
  projects
    .flatMap(p => [p.image, ...(p.sections ?? []).map(s => s.image)])
    .filter(src => src && !/^https?:/.test(src))
    .map(src => src.replace(/^\//, ''))
);

await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });

const manifest = {};
for (const src of [...sources].sort()) {
  const input = await readFile(path.join('public', src));
  const animated = src.endsWith('.gif');
  const { width, height, pageHeight } = await sharp(input, { animated }).metadata();
  // The hash makes the name change with the content, so browsers can cache it forever.
  const hash = createHash('sha256').update(input).digest('hex').slice(0, 8);
  const name = `${path.parse(src).name}-${hash}`;
  const widths = [...new Set(WIDTHS.map(w => Math.min(w, width)))];

  for (const w of widths) {
    await sharp(input, { animated })
      .resize({ width: w })
      .webp({ quality: animated ? 60 : 80, effort: 6 })
      .toFile(path.join(OUT_DIR, `${name}-${w}.webp`));
  }
  manifest[src] = { name, widths, width, height: pageHeight ?? height };
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Optimized ${sources.size} images.`);
