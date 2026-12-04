// After the build, narrow uploaded photos wider than 1600 px so editors can upload phone photos as they are.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const FORMATS = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' };

/** Rewrite `file` at most `maxWidth` wide. Returns true when the file was rewritten. */
export async function shrink(file, maxWidth = 1600) {
  const format = FORMATS[extname(file).toLowerCase()];
  if (!format) return false;
  const img = sharp(file, { failOn: 'none' }).rotate();
  const { width } = await img.metadata();
  if (!width || width <= maxWidth) return false;
  const resized = img.resize({ width: maxWidth });
  const out = format === 'jpeg' ? resized.jpeg({ quality: 80, mozjpeg: true })
    : format === 'png' ? resized.png({ compressionLevel: 9 })
    : resized.webp({ quality: 80 });
  writeFileSync(file, await out.toBuffer());
  return true;
}

function* walk(dir) {
  let names = [];
  try { names = readdirSync(dir); } catch { return; }
  for (const name of names) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(process.env.OUT_DIR ?? 'dist', 'uploads');
  let n = 0;
  for (const file of walk(root)) if (await shrink(file)) n++;
  console.log(`optimize-images: ${n} image(s) narrowed in ${root}`);
}
