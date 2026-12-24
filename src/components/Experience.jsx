import { useEffect, useRef } from 'react';
import site from '../data/site.json';
import { isPhone, loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';

const logos = import.meta.glob('../assets/logos/*.webp', { eager: true, import: 'default' });

const [clarios, tesch, ...earlier] = site.experience;
const school = site.education.map(({ degree, school: company, ...rest }) => ({ role: degree, company, ...rest }));
const scouts = site.involvement
  .filter(({ logo }) => logo)
  .map(({ org, ...rest }) => ({ company: org, ...rest }));
const timeline = [clarios, tesch, ...school, ...earlier, ...scouts];

function Entry({ role, company, team, location, period, note, bullets = [], logo }) {
  const [first, ...rest] = bullets;
  return (
    <li className="stop">
      <span className="stop-dot" aria-hidden="true" />
      <article className="stop-card">
        <img src={logos[`../assets/logos/${logo}.webp`]} alt="" className={`stop-logo logo-${logo}`} loading="lazy" />
        <p className="mt-6">{period}</p>
        <h3 className="stop-role">{role}</h3>
        <p className="mt-1 font-medium">{company}</p>
        {(team || location) && <p>{[team, location].filter(Boolean).join(', ')}</p>}
        {note && <p className="mt-4">{note}</p>}
        {first && <p className="mt-4 text-pretty">{first}</p>}
        {rest.length > 0 && (
          <details className="stop-more">
            <summary>
              <span className="when-closed">Read more</span>
              <span className="when-open">Show less</span>
            </summary>
            <ul>
              {rest.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </details>
        )}
      </article>
    </li>
  );
}

/** Timeline. The orange line follows the middle of the screen and lights each stop as it passes. */
export function Experience() {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const line = root.querySelector('.line');

    // The line runs from the center of the first card to the center of the last.
    const list = line.parentElement;
    const measure = () => {
      const center = (stop) => stop.offsetTop + stop.offsetHeight / 2;
      const stops = list.querySelectorAll('.stop');
      const top = center(stops[0]);
      line.style.top = `${top}px`;
      line.style.height = `${center(stops[stops.length - 1]) - top}px`;
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(list);
    if (prefersReducedMotion()) return () => sizes.disconnect();

    // Cards start hidden only once this script is running.
    root.classList.add('is-live');
    const observe = (selector, name, rootMargin) => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
            // Stays on once it has been passed, turns off again when scrolling back up.
            const passed = boundingClientRect.top < (rootBounds?.bottom ?? 0);
            target.closest('.stop').classList.toggle(name, isIntersecting || passed);
          }
        },
        { rootMargin },
      );
      root.querySelectorAll(selector).forEach((element) => observer.observe(element));
      return observer;
    };
    const observers = [observe('.stop', 'is-in', isPhone() ? '0px' : '0px 0px -12% 0px'), observe('.stop-dot', 'is-lit', '0px 0px -50% 0px')];

    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      const animation = gsap.fromTo(root.querySelector('.line-fill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', paused: true });
      const stop = scrub({
        gsap,
        animation,
        target: root,
        smooth: 0.2,
        getProgress: () => {
          const { top, height } = line.getBoundingClientRect();
          return (window.innerHeight / 2 - top) / height;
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
      sizes.disconnect();
      observers.forEach((observer) => observer.disconnect());
      cleanup?.();
    };
  }, []);

  return (
    <section ref={ref} id="experience" className="timeline section" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title" className="heading text-center">
          Where I’ve been.
        </h2>
        <ol className="stops">
          <li className="line" aria-hidden="true">
            <span className="line-fill" />
          </li>
          {timeline.map((entry) => (
            <Entry key={entry.role} {...entry} />
          ))}
        </ol>
      </div>
    </section>
  );
}
