/**
 * Image build step. Originals live in raw-assets/ (tracked, never deployed).
 * This writes AVIF and WebP copies at several widths into public/images/, plus
 * src/data/images.json with the real sizes so <Picture> can reserve space.
 *
 * Run with: npm run optimize:images
 *
 * To add an image: put the original in raw-assets/, add it to `photos`, run the
 * script, then use <Picture name="..." />.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const raw = (file) => resolve(root, 'raw-assets', file);
const outDir = resolve(root, 'public/images');
mkdirSync(outDir, { recursive: true });

const project = (file) => ({ in: `projects/${file}`, widths: [480, 800, 1280, 1920] });

// Widths larger than the original are skipped, so nothing is ever upscaled.
const photos = {
  headshot: { in: 'headshot.jpg', widths: [300, 560, 800, 1200] },
  oncogrid: project('ONCO_GRID_AI.jpg'),
  'cpa-research': project('CPAproject.jpg'),
  'energy-optimizer': project('MARLProject.png'),
  'radiology-summaries': project('Radiohead.png'),
  'visual-qa': project('QAProject.jpg'),
  photosynthesizers: project('PhotoSynProject.png'),
  'xsd-documentation': project('ActionsProject.png'),
  'diabetes-prediction': project('DiabetesProject.png'),
  wordle: project('WordleProject.png'),
  // The scan sits on true black, so flattening it drops the alpha channel.
  // `scan-gray` is a visual treatment of the same image, not a separate CT scan.
  scan: { in: 'Mouse-Transparent-original.png', widths: [480, 800, 1200], background: '#000' },
  'scan-gray': { in: 'Mouse-Transparent-original.png', widths: [480, 800, 1200], background: '#000', gray: true },
  // Hero blobs, recolored to liquid chrome so the orange name is the only strong color.
  'blob-1': { in: 'blobs/holo-01.webp', widths: [320, 440, 640, 1000], chrome: true },
  'blob-2': { in: 'blobs/holo-05.webp', widths: [240, 320, 640], chrome: true },
  'blob-3': { in: 'blobs/holo-06.webp', widths: [240, 480], chrome: true },
};

// Dark to light: near-black, graphite, silver, white.
const chromeStops = [
  [0, [5, 5, 7]],
  [0.3, [42, 42, 51]],
  [0.55, [125, 125, 138]],
  [0.78, [201, 201, 211]],
  [1, [255, 255, 255]],
];

/** Maps brightness to the chrome colors and keeps transparency. Returns a trimmed PNG buffer. */
async function toChrome(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const light = (i) => 0.3 * data[i] + 0.5 * data[i + 1] + 0.2 * data[i + 2];
  const solid = [];
  for (let i = 0; i < data.length; i += 28) if (data[i + 3] > 200) solid.push(light(i));
  solid.sort((a, b) => a - b);
  const low = solid[Math.floor(solid.length * 0.01)];
  const high = solid[Math.floor(solid.length * 0.985)];
  for (let i = 0; i < data.length; i += 4) {
    const value = Math.min(1, Math.max(0, (light(i) - low) / (high - low))) ** 0.8;
    const next = Math.max(1, chromeStops.findIndex(([stop]) => stop >= value));
    const [from, a] = chromeStops[next - 1];
    const [to, b] = chromeStops[next];
    const mix = (value - from) / (to - from);
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(a[c] + (b[c] - a[c]) * mix);
  }
  return sharp(data, { raw: info }).trim().png().toBuffer();
}

const manifest = {};
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

await Promise.all(
  Object.entries(photos).map(async ([name, job]) => {
    const source = job.chrome ? await toChrome(raw(job.in)) : raw(job.in);
    const { width, height } = await sharp(source).metadata();
    const widths = job.widths.filter((w) => w < width);
    if (widths.length < job.widths.length) widths.push(Math.min(width, job.widths[widths.length]));

    const sizes = [];
    for (const w of widths) {
      let image = sharp(source).resize({ width: w });
      if (!job.chrome) image = image.flatten({ background: job.background ?? '#fff' });
      if (job.gray) image = image.grayscale().linear(1.15, -6);
      const avif = resolve(outDir, `${name}-${w}.avif`);
      const webp = resolve(outDir, `${name}-${w}.webp`);
      await image.clone().avif({ quality: 55, effort: 5 }).toFile(avif);
      await image.clone().webp({ quality: 76, effort: 6 }).toFile(webp);
      sizes.push(`${w}w ${kb(statSync(avif).size)}/${kb(statSync(webp).size)}`);
    }
    manifest[name] = { width, height, widths };
    console.log(`${name.padEnd(22)} ${sizes.join('  ')}`);
  }),
);

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(resolve(root, 'src/data/images.json'), `${JSON.stringify(sorted, null, 2)}\n`);

// Timeline logos, twice the size they are shown at.
mkdirSync(resolve(root, 'src/assets/logos'), { recursive: true });
for (const [name, file] of [
  ['clarios', 'CLARIOS_LOGO.png'],
  ['teschglobal', 'TESCHGlobal_logo.png'],
  ['msoe', 'MSOE_logo.png'],
  ['wisconsin-stamping', 'wisconsinstamping.png'],
  ['eagle-scout', 'eagle-scout-banner.png'],
]) {
  await sharp(raw(`logos/${file}`))
    .trim()
    .resize({ width: 380, height: 128, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(resolve(root, `src/assets/logos/${name}.webp`));
}

// Logo and favicons, trimmed to the artwork.
const logo = await sharp(raw('logo.png')).trim().toBuffer();
await sharp(logo).resize({ height: 72 }).webp({ quality: 90 }).toFile(resolve(root, 'src/assets/logo.webp'));
for (const [file, size, background] of [
  ['favicon.png', 96, { r: 0, g: 0, b: 0, alpha: 0 }],
  ['apple-touch-icon.png', 180, '#ffffff'],
]) {
  const pad = Math.round(size * (background === '#ffffff' ? 0.14 : 0));
  await sharp(logo)
    .resize({ width: size - pad * 2, height: size - pad * 2, fit: 'contain', background })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background })
    .flatten(background === '#ffffff' ? { background } : false)
    .png({ palette: true })
    .toFile(resolve(root, 'public', file));
}
