# Agent guide

Personal portfolio of Oliver Grudzinski, live at https://olivergrudzinski.com.
Vite, React 19, React Router, Tailwind 4 and GSAP. Static build hosted on AWS Amplify.
Merging to `main` puts it live. Read `DEPLOYMENT.md` before anything that touches deploys, AWS or new file types.

Read this whole file before changing anything. When you learn something the hard way, add it to
"Lessons learned" in the same commit.

## Git

- Every commit is authored by Oliver, using the git identity already configured on this machine.
  Never change `user.name` or `user.email`, and never pass `--author`.
- Never add a `Co-Authored-By` line, a "Generated with" line, a session link, or any other mention of
  an AI tool to commits, pull requests, code comments or the site.
  `.claude/settings.json` turns these off for Claude Code. Other agents must follow this rule themselves.
- Work on a branch, never directly on `main`.
- Commit in small steps with a short imperative subject ("Add research page").
- Do not push, open a pull request, merge or deploy unless Oliver asks for it in that conversation.
- Never commit the research manuscript, `.lnk` files or secrets.

## Content

- **Oliver's current resume is the source of truth** for wording, dates, numbers, titles and awards.
  The served copy is `public/Oliver-Grudzinski-Resume.pdf`. If the site disagrees with it, fix the site.
- All site text lives in `src/data/site.json`. Do not hardcode facts in components.
- Use resume bullets word for word. Never invent, round up or strengthen a number.
- Items that are not on the resume (Wisconsin Stamping, visual QA, Photosynthesizers, diabetes, Wordle,
  XSD documentation) stay because Oliver asked for them. Keep them smaller than resume items.
- **The research paper is under review (IEEE ISBI 2027) and uses a partner's private dataset.**
  Only publish the title, authors, status, a plain summary and numbers from the abstract. No PDF,
  figures or tables until Oliver says so. Do not overstate it: SPECT added little on clean scans.
- The scan's grayscale layer is a visual treatment of the full image. Do not label it as a CT-only scan,
  and do not name the outlined regions unless Oliver confirms them.
- Do not put Oliver's phone number in page text.

## Design

The goal is sleek and professional, like an Apple product page, with real character. It must stand out
and must not look AI-generated.

- **Color:** white, fog and ink, plus true black for the intro panel, scan and footer. One
  accent, burnt orange (`accent`, or `accent-bright` on black). Purple-to-yellow heat colors belong to the
  scan only. Tokens are in `src/index.css`.
- **Text color: white on black, ink on white or fog. Set `color` wherever a black background is set. No grey text, ever.** Oliver finds it hard to read.
  That includes secondary lines, dates, captions, nav links and see-through white like `text-white/70`.
  Show hierarchy with size and weight. The accent orange is the only other text color.
- **Type:** Mona Sans only. Large, tight, sentence-case headlines. Left-aligned, except the timeline and
  sliding images headings.
- **Layout:** big images and plain text on open space. Light and black sections alternate on the homepage.
- **Motion:** each homepage section has one scroll-driven idea, listed below. Everything else only moves
  in response to something the visitor did.

### Homepage pieces Oliver asked for (do not remove or replace)

- Floating black pill nav: Home, About, logo, Projects, Contact, with the sliding orange highlight. It keeps
  the original size (58px tall, 36px links, 14px text) and charcoal black, with a larger logo. Two links on
  each side of the logo: Oliver does not want a fifth link or a separate button, because it looks uneven.
- Hero: greeting low on the left, letters tilt one after another like a stadium wave, pressing a letter
  sends a ripple. "building innovative solutions" sits below the first screen, never visible at rest, and
  flies through when the letters scatter on scroll. Chrome blobs behind it, because plain white was boring.
  Keep them silver: orange blobs next to the orange name were too much orange.
- Bobbing orange scroll button with the diagonal arrow, gone once the visitor scrolls. Its uppercase label
  and arrow are Oliver's choice.
- Black panel that rises over the hero, with a plain two-line headline and a first-person paragraph. Oliver
  rejected "Intelligent systems, built cleanly." (too AI-sounding) and "Factory video, tax forms, mouse
  scans." (corny). Write it the way he would say it out loud, and about building software in general: he does
  not want to come across as only an AI person.
- Zigzag experience timeline with logos and the orange line that follows the scroll. Each dot is centered
  on its card.
- "My research." intro, so visitors know the work is his, then the pinned mouse scan. Oliver really likes
  the scan. It needs a long scroll distance and `pace` in `scrub`, or a fast scroll skips the text.
- Two rows of project images drifting slowly in opposite directions, about 35vw over the whole section.
  Oliver found a longer distance too fast.
- Footer on every page: his original rounded dark card. "Email me." with a small email address on the
  right that assembles from letters, then the brand, Navigation and Contact columns with icons, then the
  bottom bar. Oliver rejected a version with a giant email address and a chrome blob. No "Hire me" button.

Pages should not be plain text on white. About has the waving title, the photo between two chrome blobs and
the award list that swaps images on hover. Say "See all projects", never a count.
Oliver's photo is his headshot, about 21rem wide on laptops and 16rem on phones. He does not want it filling
the screen.

- **Copy:** plain and specific. Say what was built and what it did.

### Do not use

These are what make a site look vibe coded:

- Gradient text, glass or frosted cards, glows, noise, grid backgrounds, floating shapes (the three hero
  blobs are the only exception)
- Small uppercase or monospace labels above headings (the footer column labels are the only exception)
- One word of a headline in a different color or italic (the hero name and the
  intro's second line are the only exceptions)
- Icons in rounded squares, pill tags on everything, emoji badges
- Grids of identical rounded cards, bento grids, the same shadow on every surface. Cards are for the
  timeline only.
- Fade-and-slide-up on every section, hover lift on every card, magnetic buttons, custom cursors
- Decorative numbering (01, 02, 03) and arrows added to link text
- Filler such as "innovative solutions", "passionate", "seamless", "let's build something together".
  The one exception is the hero's "building innovative solutions", which Oliver chose to keep.
- Default choices: Inter, Geist, purple gradients, cream backgrounds. Icons are for the footer only
  (`src/components/Icon.jsx`).

## Performance and mobile

- Homepage JavaScript stays under 130 KB gzipped on phones, GSAP included. Laptops also load Lenis.
- Lighthouse mobile: performance 95+, accessibility 100, layout shift under 0.05.
- Animate `transform` and `opacity` only (the scan's small SVG outlines are the one exception). No `backdrop-filter`, no animated `filter`, no always-on
  `requestAnimationFrame` loops. Stop CSS animations when they are off screen.
- Oliver wants smooth scrolling. Lenis glides the mouse wheel and trackpad (`src/lib/smoothScroll.js`),
  shorter than his original and with a top speed, because fast flicks flew past the content. Phones scroll natively and never download it. It sleeps when nothing moves.
- GSAP core loads after first paint and is used only for scroll-driven sections, through
  `src/lib/scrub.js`. ScrollTrigger is not needed.
- Images go through `npm run optimize:images`. Always set `width` and `height`. Never stretch a
  low-resolution image.
- Phones get their own animations, not a squeezed desktop version (`isPhone` in `src/lib/scrub.js`): the hero
  is pinned while the letters fly, only the scan image is pinned while its texts scroll with the finger, cards never fade over text, and touch scrolling gets almost no smoothing.
- A phone preview that cuts off the right side and moves the fixed nav is pinch-zoomed, not a layout bug.
  Check `visualViewport.scale` before changing any CSS.
- Judge animation from a recording of real swipes, not from still screenshots.
- Root font size is 16px up to 1600px wide, then grows, so big monitors don't look empty.
- Design for a 360px phone as its own layout. Touch targets are at least 44px. Use `svh`, not `vh`.
- Respect `prefers-reduced-motion`: visitors get a complete, still page.

## Commands

```
npm run dev               local server
npm run build             production build into dist/
npm run preview           serve the production build
npm run lint              must pass before every commit
npm run optimize:images   regenerate served images from raw-assets/
```

Before calling visual work done, build it and look at real screenshots at 360, 768, 1440 and 1920px.

## Code map

- `src/data/site.json`: all content
- `src/pages/`: one file per route, wired up in `src/App.jsx`
- `src/lib/scrub.js`: ties an animation to scroll position
- `src/components/`: shared pieces. The homepage, in order: `LetterCollision` (hero), `Intro`,
  `Experience`, `ScanSection`, `SlidingImages`, then `Contact` (the footer on every page)
- `raw-assets/`: full-size originals, never deployed
- `scripts/optimize-images.mjs`: image pipeline

## Lessons learned

- `overflow: hidden` on any ancestor silently breaks `position: sticky`. Use `overflow-x: clip`.
- Pinning with GSAP inside a wrapper that has a transform or its own stacking context broke before.
  Prefer `position: sticky` and let GSAP only drive progress.
- Fixed elements get trapped inside a parent with animated opacity or transform. Keep the nav outside.
- `backdrop-filter` made the old site lag on phones.
- Elements waiting off to the side for an entrance widen the page on phones and push the fixed nav
  off-center, even with `overflow-x: clip` on `body`. Clip the section itself.
- Vite embeds images under 4 KB into the JavaScript. `assetsInlineLimit: 0` keeps the bundle in budget.
- React Router gives every fresh page load the same scroll key, so opening one page could restore another
  page's scroll position. `ScrollRestoration` in `Layout` uses the path instead. It also mounts one step late:
  mounted with the page, it loses the saved position on reload and jumps to the top.
- Window height changes when a phone hides its address bar. Measure an `svh` element instead.
- GSAP folds CSS `rotate` and `translate` into its own starting point when it first touches an element, so
  letters caught mid-wave stayed slanted for good. Use `fromTo` with explicit starting values there.
- An `IntersectionObserver` can report several changes in one call. Read the last entry, not the first.
- Letter fall distance used to be based on total page height, so editing any section changed the hero.
  Keep it based on the viewport.
- The old host returned `index.html` with status 200 for file types missing from a rewrite rule. That broke every
  AVIF image and the resume on the live site while everything worked locally. Check the preview before merging
  and the live site after, by content type and not only status code. See `DEPLOYMENT.md`.
- Commits are GPG signed. If signing hangs or fails, the key is locked: ask Oliver to unlock it. Do not
  skip signing without permission.
- `#c1460a` is the lightest orange that passes contrast on the fog background.
- The domain is `olivergrudzinski.com`. `grudzinskioliver.com` does not exist.
