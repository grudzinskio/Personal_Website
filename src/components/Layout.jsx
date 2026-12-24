import { useLayoutEffect, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { smoothScroll } from '../lib/smoothScroll';
import { Contact } from './Contact';
import { Nav } from './Nav';

// Fresh page loads all share one key, so tell them apart by path.
const scrollKey = ({ key, pathname }) => (key === 'default' ? pathname : key);

const POSITIONS = 'scroll-positions';

// Opening a page starts at the top. Only reload and back return to the old position.
try {
  if (performance.getEntriesByType('navigation')[0]?.type === 'navigate') sessionStorage.removeItem(POSITIONS);
} catch {
  // Storage is blocked, so there is nothing to clear.
}

export function Layout() {
  // The router ignores a restored position until it has mounted, so this waits one step.
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => setMounted(true), []);

  // Starts over on every navigation, before the router moves the page, so a glide never fights the jump.
  const { key } = useLocation();
  useLayoutEffect(() => smoothScroll(), [key]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Contact />
      {mounted && <ScrollRestoration getKey={scrollKey} storageKey={POSITIONS} />}
    </>
  );
}
