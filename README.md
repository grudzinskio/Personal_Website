# olivergrudzinski.com

My portfolio: experience, projects and machine learning research.

Built with React, Vite, Tailwind CSS and GSAP. Hosted as a static site on AWS (S3 and CloudFront).

## Run it

```bash
npm install
npm run dev
```

Requires Node 20 or newer. The local site runs at http://localhost:5173.

## Edit it

- Text, jobs and projects: `src/data/site.json`
- Resume: replace `public/Oliver-Grudzinski-Resume.pdf`
- Images: add the original to `raw-assets/`, add it to `scripts/optimize-images.mjs`, then run
  `npm run optimize:images`

## Deploy it

```bash
npm run build
```

Upload everything in `dist/` to the S3 bucket, then invalidate `/*` in CloudFront.

Contributor and AI agent rules are in [AGENTS.md](AGENTS.md).

## Contact

grudzinskioliver@gmail.com · [LinkedIn](https://www.linkedin.com/in/grudzinskioliver/) · [GitHub](https://github.com/grudzinskio)
