import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import site from '../data/site.json';
import { isPhone, loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';
import { Picture } from './Picture';

// Traced over the scan at its original 1684 x 2528 size (raw-assets/Mouse_Layers.svg).
const outlines = [
  'M723.5 966L680.5 1004V1053.5L711 1062.5L779 1027L811 1008L807.5 966L817 937L789.5 903L756 926L772 954.5L750 981L723.5 966Z',
  'M921.155 1027L842 920.718L933.976 820L1007 936.855L921.155 1027Z',
  'M607.5 1304.5V1425L630.5 1449.5L684 1388.5L666 1441L711 1512L766.5 1463.5L813.5 1364L827.5 1178L813.5 1141.5L778 1113L729.5 1104.5L666 1125.5L607.5 1189.5V1304.5Z',
  'M942.5 1290.5L901.5 1341.5H891.5V1564.5L942.5 1492L961 1509H1003.5L1045 1483.5V1412.5L1028 1358.5L1003.5 1321.5L942.5 1290.5Z',
];

const sizes = '(min-width: 768px) 90vh, 100vw';

/** Laptops: the whole panel is pinned, and the three texts take turns in one spot. */
function laptopTimeline(gsap) {
  const [one, two, three] = gsap.utils.toArray('.scan-step');
  return gsap
    .timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo('.scan-image', { scale: 1.7 }, { scale: 1, duration: 6, ease: 'power1.inOut' }, 0)
    .to(one, { opacity: 0, duration: 0.3 }, 2.4)
    .to('.scan-color', { opacity: 1, duration: 2.2 }, 2.6)
    .to(two, { opacity: 1, duration: 0.3 }, 2.65)
    .to(two, { opacity: 0, duration: 0.3 }, 5.4)
    .to('.scan-outline', { strokeDashoffset: 0, duration: 1.4, stagger: 0.2 }, 5.5)
    .to(three, { opacity: 1, duration: 0.3 }, 5.65)
    .to({}, { duration: 1.6 });
}

/**
 * Phones: only the scan is pinned. The texts are normal page content that parks under it, so they
 * move with the finger. Times are in `svh` of scrolling and follow the heights in index.css:
 * a new text starts to rise at 77 and 192, and is in place at 115 and 230.
 */
function phoneTimeline(gsap) {
  const [one, two] = gsap.utils.toArray('.scan-text');
  return gsap
    .timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo('.scan-image', { scale: 1.4 }, { scale: 1, duration: 130, ease: 'power1.inOut' }, 0)
    .to(one, { opacity: 0, duration: 16 }, 77)
    .to('.scan-color', { opacity: 1, duration: 55 }, 82)
    .to(two, { opacity: 0, duration: 16 }, 192)
    .to('.scan-outline', { strokeDashoffset: 0, duration: 40, stagger: 5 }, 200)
    .to({}, { duration: 52 });
}

/**
 * Pinned scan. Scrolling pulls back from the bones, brings in the color, then
 * draws the outlines. Pinning is plain `position: sticky`; GSAP only sets progress.
 */
export function ScanSection() {
  const ref = useRef(null);
  const [phone, setPhone] = useState(isPhone);

  // Turning a phone sideways switches to the laptop version.
  useEffect(() => {
    const update = () => setPhone(isPhone());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (prefersReducedMotion()) return undefined;

    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      const context = gsap.context(() => {
        const screen = root.querySelector('.scan-screen');
        cleanup = scrub({
          gsap,
          animation: phone ? phoneTimeline(gsap) : laptopTimeline(gsap),
          target: root,
          pace: phone ? 0 : 4,
          getProgress: () => {
            const box = root.getBoundingClientRect();
            return -box.top / (box.height - screen.offsetHeight);
          },
        });
      }, root);
      const stop = cleanup;
      cleanup = () => {
        stop();
        context.revert();
      };
    });

    return () => {
      cancelled = true;
      cancelIdle();
      cleanup?.();
    };
  }, [phone]);

  const link = (
    <Link to="/research" viewTransition className="link link-light">
      Read about the research
    </Link>
  );

  return (
    <section aria-labelledby="research">
      <div className="scan-intro">
        <div className="wrap">
          <h2 id="research" className="heading">
            {site.paper.intro.title}
          </h2>
          <p>{site.paper.intro.body}</p>
        </div>
      </div>
      <div ref={ref} className="scan">
        <div className="scan-screen" />
        <div className="scan-stage">
          <div className="scan-frame">
            <div className="scan-image">
              <Picture name="scan-gray" alt="Preclinical mouse scan with four regions outlined" sizes={sizes} />
              <div className="scan-color">
                <Picture name="scan" alt="" sizes={sizes} />
              </div>
              <svg viewBox="0 0 1684 2528" aria-hidden="true">
                {outlines.map((d) => (
                  <path key={d} d={d} pathLength="1" className="scan-outline" />
                ))}
              </svg>
            </div>
          </div>
          <div className="wrap scan-copy">
            <div className="scan-steps">
              {site.paper.steps.map(({ title, body }, index) => (
                <div key={title} className="scan-step">
                  <div className="scan-text">
                    <h3 className="heading">{title}</h3>
                    <p>{body}</p>
                    {/* On phones the link belongs to the last text. */}
                    {phone && index === site.paper.steps.length - 1 && link}
                  </div>
                </div>
              ))}
            </div>
            {!phone && link}
          </div>
        </div>
      </div>
    </section>
  );
}
