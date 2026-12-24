import { useEffect, useRef } from 'react';
import { Link, useViewTransitionState } from 'react-router-dom';
import images from '../data/images.json';
import site from '../data/site.json';
import { loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';
import { Picture } from './Picture';

const bySlug = (slug) => site.projects.find((project) => project.slug === slug);

// Split so both rows come out about the same length.
const rows = [
  ['oncogrid', 'radiology-summaries', 'cpa-research', 'wordle', 'xsd-documentation'],
  ['energy-optimizer', 'photosynthesizers', 'visual-qa', 'diabetes-prediction'],
].map((row) => row.map(bySlug));

function Slide({ slug, title, alt }) {
  const to = `/projects/${slug}`;
  const morphing = useViewTransitionState(to);
  const { width, height } = images[slug];
  return (
    <li>
      <Link to={to} viewTransition className="slide">
        <span className="slide-frame" style={{ aspectRatio: `${width} / ${height}` }}>
          <Picture
            name={slug}
            alt={alt}
            sizes="(min-width: 1224px) 37vw, 28rem"
            style={{ viewTransitionName: morphing ? 'project-shot' : undefined }}
          />
        </span>
        <span className="slide-title">{title}</span>
      </Link>
    </li>
  );
}

/** Two rows of projects that slide in opposite directions as you scroll. */
export function SlidingImages() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = ref.current;
    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      // The rows turn --slide into a distance in CSS, so resizing needs no recalculation.
      const animation = gsap.fromTo(
        root.querySelectorAll('.slides'),
        { '--slide': 0 },
        { '--slide': 1, ease: 'none', paused: true },
      );
      const stop = scrub({
        gsap,
        animation,
        target: root,
        smooth: 0.25,
        getProgress: () => {
          const { top, height } = root.getBoundingClientRect();
          return (window.innerHeight - top) / (window.innerHeight + height);
        },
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

  return (
    <section ref={ref} className="section" aria-labelledby="work">
      <div className="wrap text-center">
        <h2 id="work" className="heading">
          Selected work.
        </h2>
      </div>
      <div className="slide-rows">
        {rows.map((row, index) => (
          <div key={index} className="slide-window">
            <ul className={`slides ${index ? 'slides-back' : ''}`}>
              {row.map((project) => (
                <Slide key={project.slug} {...project} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap text-center">
        <Link to="/projects" viewTransition className="button">
          See all projects
        </Link>
      </div>
    </section>
  );
}
