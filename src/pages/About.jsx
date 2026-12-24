import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LetterDisplay } from '../components/LetterDisplay';
import { Picture } from '../components/Picture';
import site from '../data/site.json';
import { ripple } from '../lib/ripple';
import { useTitle } from '../lib/useTitle';

// Best result first. The award text is "place, event".
const awards = ['cpa-research', 'oncogrid', 'energy-optimizer', 'radiology-summaries'].map((slug) => {
  const { title, alt, award } = site.projects.find((project) => project.slug === slug);
  const [place, ...event] = award.split(', ');
  return { slug, title, alt, place, event: event.join(', ') };
});

function Awards() {
  const [active, setActive] = useState(0);
  return (
    <section className="awards" aria-labelledby="awards">
      <div className="wrap">
        <h2 id="awards" className="heading">
          Hackathon awards
        </h2>
        <div className="awards-grid">
          <ul>
            {awards.map(({ slug, title, place, event }, index) => (
              <li key={slug}>
                <Link
                  to={`/projects/${slug}`}
                  viewTransition
                  className="award"
                  data-active={index === active || undefined}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <span>
                    <span className="award-place">{place}</span>
                    <span className="mt-2 block text-lg text-balance">{event}</span>
                    <span className="block text-lg font-semibold">{title}</span>
                  </span>
                  <Picture name={slug} alt="" sizes="120px" className="award-thumb" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="awards-stage" aria-hidden="true">
            {awards.map(({ slug }, index) => (
              <div key={slug} data-active={index === active || undefined}>
                <Picture name={slug} alt="" sizes="(min-width: 768px) 42vw, 1px" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ period, title, detail }) {
  return (
    <li className="row row-static">
      <span className="row-period">{period}</span>
      <span>
        <span className="row-title">{title}</span>
        <span className="mt-1 block text-lg">{detail}</span>
      </span>
    </li>
  );
}

export function About() {
  useTitle('About');
  const top = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries[0].target.classList.toggle('is-paused', !entries.at(-1).isIntersecting);
    });
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section ref={top} className="about-top" onPointerDown={ripple}>
        <div className="wrap about-grid">
          <div>
            <h1 className="page-title wave">
              <span className="sr-only">About me</span>
              <span aria-hidden="true">
                <LetterDisplay word="About" /> <LetterDisplay word="me" start={5} />
              </span>
            </h1>
            <p className="intro-lead mt-8 sm:mt-10">{site.summary.lead}</p>
            <p className="mt-6 max-w-[52ch] text-lg text-pretty sm:text-xl">{site.summary.rest}</p>
            <a href={site.resume} target="_blank" rel="noopener" className="button mt-8 sm:mt-10">
              Open my resume
            </a>
          </div>
          <div className="about-photo">
            <div className="blob about-blob-back">
              <Picture name="blob-2" alt="" sizes="(min-width: 768px) 17vw, 45vw" />
            </div>
            <Picture
              name="headshot"
              alt="Oliver Grudzinski"
              sizes="(min-width: 768px) 21rem, 16rem"
              priority
              className="portrait"
            />
            <div className="blob about-blob-front">
              <Picture name="blob-3" alt="" sizes="(min-width: 768px) 13vw, 32vw" />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="heading">Education</h2>
        <ul className="mt-10 sm:mt-14">
          {site.education.map(({ degree, school, period, note }) => (
            <Row key={degree} period={period} title={degree} detail={[school, note].filter(Boolean).join(', ')} />
          ))}
        </ul>
      </section>

      <Awards />

      <section className="wrap section">
        <h2 className="heading">Skills</h2>
        <dl className="mt-10 sm:mt-14">
          {site.skills.map(({ group, items }) => (
            <div key={group} className="row skill">
              <dt>{group}</dt>
              <dd>{items}</dd>
            </div>
          ))}
        </dl>

        <h2 className="heading mt-24 sm:mt-36">Involvement</h2>
        <ul className="mt-10 sm:mt-14">
          {site.involvement.map(({ role, org, period }) => (
            <Row key={org} period={period} title={role} detail={org} />
          ))}
        </ul>
      </section>
    </>
  );
}
