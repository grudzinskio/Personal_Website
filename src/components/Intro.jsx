import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import site from '../data/site.json';
import { loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';
import { Picture } from './Picture';

/** Black panel that rises over the hero, widening to the full screen as it arrives. */
export function Intro() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = ref.current;
    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      const panel = root.querySelector('.intro-panel');
      const animation = gsap.fromTo(panel, { scale: 0.93 }, { scale: 1, ease: 'none', paused: true });
      const stop = scrub({
        gsap,
        animation,
        target: root,
        smooth: 0.25,
        getProgress: () => 1.15 - root.getBoundingClientRect().top / window.innerHeight,
      });
      cleanup = () => {
        stop();
        animation.revert();
      };
    });
    return () => {
      cancelled = true;
      cancelIdle();
      cleanup?.();
    };
  }, []);

  const { lines, body } = site.intro;
  return (
    <section ref={ref} className="intro" aria-labelledby="intro">
      <div className="intro-panel" aria-hidden="true" />
      <div className="wrap intro-grid">
        <div>
          <h2 id="intro" className="heading intro-title">
            {lines.map((line) => (
              <span key={line} className="block last:text-accent-bright">
                {line}{' '}
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-[40ch] text-lg text-pretty sm:mt-8 sm:text-xl">{body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 sm:mt-10">
            <Link to="/projects" viewTransition className="button">
              View projects
            </Link>
            <Link to="/about" viewTransition className="link link-light">
              More about me
            </Link>
          </div>
        </div>
        <Picture
          name="headshot"
          alt="Oliver Grudzinski"
          sizes="(min-width: 768px) 21rem, 16rem"
          className="portrait"
        />
      </div>
    </section>
  );
}
