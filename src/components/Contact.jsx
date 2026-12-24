import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.webp';
import site from '../data/site.json';
import { loadGsap, prefersReducedMotion, scrub, whenIdle } from '../lib/scrub';
import { Icon } from './Icon';
import { LetterDisplay } from './LetterDisplay';

const pages = [
  ['Home', '/'],
  ['About', '/about'],
  ['Projects', '/projects'],
  ['Contact', '#contact'],
];

const socials = [
  ['GitHub', site.github, 'github'],
  ['LinkedIn', site.linkedin, 'linkedin'],
  ['Instagram', site.instagram, 'instagram'],
];

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      return; // The address is still right there to select.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" className="copy" onClick={copy} aria-label="Copy email address" title="Copy">
      <Icon name={copied ? 'check' : 'copy'} />
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </button>
  );
}

/** Footer. The letters that scattered in the hero come back together as the email address. */
export function Contact() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = ref.current;
    let cleanup;
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      const { random } = gsap.utils;
      const context = gsap.context(() => {
        const animation = gsap.from('.letter', {
          x: () => random(-40, 40),
          y: () => random(-44, 44),
          rotation: () => random(-120, 120),
          opacity: 0,
          ease: 'power2.out',
          duration: 1,
          stagger: { amount: 0.35, from: 'random' },
          paused: true,
        });
        cleanup = scrub({
          gsap,
          animation,
          target: root,
          // Finished a little before the very bottom of the page.
          getProgress: () => {
            const { top, height } = root.getBoundingClientRect();
            return (window.innerHeight - top) / (Math.min(height, window.innerHeight) * 0.88);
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
  }, []);

  return (
    <footer ref={ref} id="contact" className="contact">
      <div className="contact-card">
        <div className="contact-head">
          <h2>Email me.</h2>
          <div className="flex items-center gap-2">
            <a href={`mailto:${site.email}`} aria-label={site.email} className="email">
              <LetterDisplay word={site.email} />
            </a>
            <CopyEmail />
          </div>
        </div>

        <div className="contact-columns">
          <div>
            <p className="flex items-center gap-3 text-xl font-semibold tracking-tight">
              <img src={logo} alt="" width="129" height="72" loading="lazy" className="h-9 w-auto" />
              {site.name}
            </p>
            <p className="mt-4 max-w-[42ch]">{site.footer}</p>
            <ul className="mt-6 flex gap-3">
              {socials.map(([label, href, icon]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={label} className="social">
                    <Icon name={icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer">
            <h3 className="contact-label">Navigation</h3>
            <ul>
              {pages.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} viewTransition={!to.startsWith('#')} className="footer-link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className="contact-label">Contact</h3>
            <ul>
              <li>
                <a href={`mailto:${site.email}`} className="footer-link">
                  <Icon name="mail" />
                  {site.email}
                </a>
              </li>
              <li className="footer-link">
                <Icon name="pin" />
                Greater Milwaukee Area, WI
              </li>
              <li>
                <a href={site.github} target="_blank" rel="noopener" className="footer-link">
                  <Icon name="github" />
                  github.com/grudzinskio
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="contact-end">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex gap-7">
            <Link to="/research" viewTransition className="footer-link">
              Research
            </Link>
            <a href={site.resume} target="_blank" rel="noopener" className="footer-link">
              Resume
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
