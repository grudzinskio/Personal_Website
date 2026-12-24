import { Link } from 'react-router-dom';
import { useTitle } from '../lib/useTitle';

export function NotFound() {
  useTitle('Page not found');
  return (
    <div className="wrap page min-h-[70svh]">
      <h1 className="page-title">This page doesn’t exist.</h1>
      <p className="page-intro">The link may be old or mistyped.</p>
      <Link to="/" viewTransition className="link mt-6">
        Go to the homepage
      </Link>
    </div>
  );
}
