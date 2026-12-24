import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/logo.webp';
import site from '../data/site.json';

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '#contact' },
];

const Logo = (props) => <img src={logo} alt="" width="129" height="72" {...props} />;

/** Floating pill with a highlight that slides to the hovered link, then back to the current page. */
export function Nav() {
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState(null);
  const [atContact, setAtContact] = useState(false);
  const pill = useRef(null);
  const bubble = useRef(null);
  const menu = useRef(null);

  const page = links.find(({ to }) => to === pathname || (to !== '/' && pathname.startsWith(`${to}/`)))?.label;
  const current = atContact ? 'Contact' : page;
  const target = hovered ?? current;

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setAtContact(entries.at(-1).isIntersecting), {
      rootMargin: '-60% 0px 0px 0px',
    });
    observer.observe(document.getElementById('contact'));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const place = () => {
      const link = pill.current.querySelector('[data-target]');
      bubble.current.style.opacity = link ? 1 : 0;
      if (!link) return;
      bubble.current.style.width = `${link.offsetWidth}px`;
      bubble.current.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    // Also runs when the font loads or the logo label opens, since both change the pill's width.
    const observer = new ResizeObserver(place);
    observer.observe(pill.current);
    place();
    return () => observer.disconnect();
  }, [target]);

  const link = ({ label, to }) => (
    <Link
      key={label}
      to={to}
      viewTransition={!to.startsWith('#')}
      className="nav-link"
      data-target={label === target || undefined}
      aria-current={label === page ? 'page' : undefined}
      onMouseEnter={() => setHovered(label)}
      onFocus={() => setHovered(label)}
      onBlur={() => setHovered(null)}
    >
      {label}
    </Link>
  );

  const closeMenu = () => menu.current.close();

  return (
    <header className="nav">
      <nav aria-label="Main" ref={pill} className="nav-pill nav-desktop" onMouseLeave={() => setHovered(null)}>
        <span ref={bubble} className="nav-bubble" aria-hidden="true" />
        {links.slice(0, 2).map(link)}
        <Link to="/" viewTransition aria-label="Oliver Grudzinski, home" className="nav-logo">
          <Logo className="h-8 w-auto" />
          <span className="nav-credit" aria-hidden="true">
            <span>
              <span className="block pl-3 text-sm leading-tight whitespace-nowrap">
                Made by
                <br />
                <b className="font-semibold">Oliver Grudzinski</b>
              </span>
            </span>
          </span>
        </Link>
        {links.slice(2).map(link)}
      </nav>

      <div className="nav-pill nav-mobile">
        <Link to="/" viewTransition aria-label="Oliver Grudzinski, home" className="flex h-11 items-center px-2">
          <Logo className="h-7 w-auto" />
        </Link>
        <button type="button" aria-label="Open menu" className="menu-button" onClick={() => menu.current.showModal()}>
          <span />
        </button>
      </div>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="nav-pill">
          <Logo className="mx-2 h-7 w-auto" />
          <button type="button" aria-label="Close menu" className="menu-button is-open" onClick={closeMenu}>
            <span />
          </button>
        </div>
        <nav aria-label="Menu">
          {links.map(({ label, to }) => (
            <Link key={label} to={to} onClick={closeMenu} aria-current={label === page ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <a href={site.resume} target="_blank" rel="noopener" className="link link-light">
          Resume
        </a>
      </dialog>
    </header>
  );
}
