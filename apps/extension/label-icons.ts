import { mkdir, readFile } from 'node:fs/promises';

import { fileURLToPath } from 'node:url';

import { addIconLabel } from '@inkling/ui/icon-label';

import sharp from 'sharp';

const ICONS_DIRECTORY = new URL('../../brand/svg/', import.meta.url);
const OUTPUT_DIRECTORY = new URL('./.wxt/labeled-icons/', import.meta.url);

type PublicFile = { absoluteSrc?: string; relativeDest: string };

/** Points the extension's icon files at labeled copies. The files in public/ stay as they are. */
export async function labelIcons(files: PublicFile[], label: string) {
  await mkdir(OUTPUT_DIRECTORY, { recursive: true });

  for (const file of files) {
    const size = Number(file.relativeDest.match(/^icon[\\/](\d+)\.png$/)?.[1]);

    if (size) {
      const svg = await readFile(new URL(size < 32 ? 'icon-small.svg' : 'icon.svg', ICONS_DIRECTORY), 'utf8');
      const output = fileURLToPath(new URL(`${size}.png`, OUTPUT_DIRECTORY));

      // Rendering at four times the size first keeps small icons smooth.
      const large = await sharp(Buffer.from(addIconLabel(svg, label)), { density: size < 32 ? 288 : (288 * size) / 64 })
        .png()
        .toBuffer();

      await sharp(large).resize(size, size).png().toFile(output);
      file.absoluteSrc = output;
    }
  }
}
