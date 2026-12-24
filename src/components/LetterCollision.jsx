import { useEffect, useRef } from 'react';
import { ripple } from '../lib/ripple';
import { isPhone, loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';
import { LetterDisplay } from './LetterDisplay';
import { Picture } from './Picture';

const greeting = [
  [{ word: 'Hello,', start: 0 }, { word: 'I’m', start: 6 }],
  [
    { word: 'Oliver', start: 9, className: 'text-accent' },
    { word: 'Grudzinski', start: 15, className: 'text-accent' },
  ],
];

// Waits below the first screen. Nobody sees it at rest; it only flies past on scroll.
const hidden = ['building', 'innovative', 'solutions'];

const blobs = [
  { name: 'blob-1', sizes: '(min-width: 768px) 37vw, 54vw', depth: 1 },
  { name: 'blob-2', sizes: '(min-width: 768px) 24vw, 40vw', depth: 0.6 },
  { name: 'blob-3', sizes: '(min-width: 768px) 16vw, 25vw', depth: 1.6 },
];

/**
 * Hero. The greeting ripples in a wave, then every letter scatters as you scroll
 * while the hidden words fly up from below. Distances come from the viewport,
 * so page length never affects them.
 */
export function LetterCollision() {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;

    // The scroll button leaves as soon as the visitor has the idea.
    const hint = () => root.classList.toggle('is-scrolled', window.scrollY > 100);
    hint();
    window.addEventListener('scroll', hint, { passive: true });
    const stopHint = () => window.removeEventListener('scroll', hint);
    if (prefersReducedMotion()) return stopHint;

    const visibility = new IntersectionObserver((entries) => {
      root.classList.toggle('is-paused', !entries.at(-1).isIntersecting);
    });
    visibility.observe(root);

    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      const { random, toArray } = gsap.utils;
      // The stage never changes size, unlike the window when a phone hides its address bar.
      const height = isPhone() ? root.firstElementChild.offsetHeight : window.innerHeight;
      const context = gsap.context(() => {
        // Faster letters read as closer, so they also grow. On a phone the hero is pinned,
        // so letters travel less far, spread across the screen and stay sharp.
        const phone = isPhone();
        const travel = phone ? 5 : 9;
        const fly = (minSpeed, drift) => ({
          y: () => (1 - random(minSpeed, 1.5)) * height * travel,
          x: () => random(...drift) * window.innerWidth,
          scale: () => (phone ? random(0.85, 1.3) : random(0.8, 1.9)),
          rotation: () => random(-40, 40),
          ease: 'none',
          duration: 1,
        });
        // Spelled out because GSAP would otherwise read a letter mid-wave and keep that tilt for good.
        const upright = { x: 0, y: 0, scale: 1, rotation: 0 };
        const animation = gsap
          .timeline({ paused: true })
          .fromTo('.hero-greeting .letter', upright, fly(0.8, phone ? [-0.1, 0.35] : [-0.08, 0.08]), 0)
          .fromTo('.hero-hidden .letter', upright, fly(phone ? 1.17 : 1.08, phone ? [-0.05, 0.4] : [-0.08, 0.08]), 0)
          .to('.letter', { opacity: 0, ease: 'none', duration: 0.5 }, 0.5);
        toArray('.blob').forEach((blob, index) => {
          const { depth } = blobs[index];
          animation.to(
            blob,
            { y: -0.35 * depth * height, rotation: 24 * depth, scale: 1 + depth * 0.16, ease: 'none', duration: 1 },
            0,
          );
        });
        cleanup = scrub({
          gsap,
          animation,
          target: root,
          getProgress: () => window.scrollY / (height * 0.8),
        });
      }, root);

      // Blobs lean away from the mouse, the closest one the most.
      const movers = window.matchMedia('(hover: hover)').matches
        ? toArray('.blob-lean', root).map((blob, index) => ({
            x: gsap.quickTo(blob, 'x', { duration: 0.9, ease: 'power3.out' }),
            y: gsap.quickTo(blob, 'y', { duration: 0.9, ease: 'power3.out' }),
            reach: -26 * blobs[index].depth,
          }))
        : [];
      const lean = (event) => {
        for (const { x, y, reach } of movers) {
          x((event.clientX / window.innerWidth - 0.5) * 2 * reach);
          y((event.clientY / window.innerHeight - 0.5) * 2 * reach);
        }
      };
      if (movers.length) root.addEventListener('pointermove', lean, { passive: true });

      const stop = cleanup;
      cleanup = () => {
        stop();
        root.removeEventListener('pointermove', lean);
        context.revert();
      };
    });

    return () => {
      cancelled = true;
      stopHint();
      cancelIdle();
      visibility.disconnect();
      cleanup?.();
    };
  }, []);

  const scrollOn = () =>
    window.scrollTo({ top: ref.current.offsetHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

  return (
    <section ref={ref} className="hero" onPointerDown={ripple}>
      <div className="hero-stage">
        <div className="blobs" aria-hidden="true">
          {blobs.map(({ name, sizes }) => (
            <div key={name} className={`blob ${name}`}>
              <div className="blob-lean">
                <Picture name={name} alt="" sizes={sizes} priority />
              </div>
            </div>
          ))}
        </div>
        <h1 className="wrap">
          <span className="sr-only">Hello, I’m Oliver Grudzinski, building innovative solutions</span>
          <span aria-hidden="true" className="hero-greeting wave">
            {greeting.map((line, index) => (
              <span key={index} className="hero-line">
                {line.map((item) => (
                  <LetterDisplay key={item.word} {...item} />
                ))}
              </span>
            ))}
          </span>
          <span aria-hidden="true" className="hero-line hero-hidden">
            {hidden.map((word) => (
              <LetterDisplay key={word} word={word} />
            ))}
          </span>
        </h1>
        <button type="button" className="button hero-scroll" onClick={scrollOn}>
          Scroll
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 7 10 10M17 7v10H7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
