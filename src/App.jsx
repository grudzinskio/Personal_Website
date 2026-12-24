import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { whenIdle } from './lib/scrub';
import { NotFound } from './pages/NotFound';

// The homepage ships first; the other pages load once the browser is idle.
const pages = {
  About: () => import('./pages/About'),
  Project: () => import('./pages/Project'),
  Projects: () => import('./pages/Projects'),
  Research: () => import('./pages/Research'),
};
const lazy = (name) => () => pages[name]().then((module) => ({ Component: module[name] }));
whenIdle(() => Object.values(pages).forEach((load) => load()));

const router = createBrowserRouter([
  {
    element: <Layout />,
    hydrateFallbackElement: <></>,
    children: [
      { index: true, element: <Home /> },
      { path: 'projects', lazy: lazy('Projects') },
      { path: 'projects/coco', element: <Navigate to="/projects" replace /> },
      { path: 'projects/:slug', lazy: lazy('Project') },
      { path: 'research', lazy: lazy('Research') },
      { path: 'about', lazy: lazy('About') },
      { path: 'contact', element: <Navigate to="/#contact" replace /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
