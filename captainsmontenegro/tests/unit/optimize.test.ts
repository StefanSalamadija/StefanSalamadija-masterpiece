import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { shrink } from '../../scripts/optimize-images.mjs';

const make = async (file: string, width: number) =>
  sharp({ create: { width, height: Math.round(width / 3), channels: 3, background: '#335577' } }).jpeg().toFile(file);

describe('shrink', () => {
  test('narrows a wide photo to 1600 px', async () => {
    const file = join(mkdtempSync(join(tmpdir(), 'img-')), 'wide.jpg');
    await make(file, 3000);
    expect(await shrink(file)).toBe(true);
    expect((await sharp(file).metadata()).width).toBe(1600);
  });
  test('leaves a small photo untouched', async () => {
    const file = join(mkdtempSync(join(tmpdir(), 'img-')), 'small.jpg');
    await make(file, 800);
    expect(await shrink(file)).toBe(false);
    expect((await sharp(file).metadata()).width).toBe(800);
  });
});
