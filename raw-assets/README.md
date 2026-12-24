# raw-assets

Full-size originals. They are tracked in git but never deployed.

`npm run optimize:images` reads them and writes:

- `public/images/`: AVIF and WebP copies at several widths
- `src/data/images.json`: the real size of each image
- `src/assets/logo.webp`, `public/favicon.png` and `public/apple-touch-icon.png`

To add an image, put the original here, add it to `scripts/optimize-images.mjs`, run the command, then use
`<Picture name="..." />`. Never reference this folder from app code.

`public/social.png` (the link preview image) is made by hand. The timeline logos in `logos/` are written to
`src/assets/logos/`. The hero blobs in `blobs/` are recolored to chrome by the script.
