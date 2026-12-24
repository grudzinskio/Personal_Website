import { Link, useParams } from 'react-router-dom';
import { Picture } from '../components/Picture';
import images from '../data/images.json';
import site from '../data/site.json';
import { useTitle } from '../lib/useTitle';
import { NotFound } from './NotFound';

export function Project() {
  const { slug } = useParams();
  const index = site.projects.findIndex((project) => project.slug === slug);
  const project = site.projects[index];
  useTitle(project?.title ?? 'Page not found');
  if (!project) return <NotFound />;

  const next = site.projects[(index + 1) % site.projects.length];

  return (
    <article className="wrap page">
      <h1 className="page-title">{project.title}</h1>
      {project.award && <p className="mt-5 text-lg sm:text-xl">{project.award}</p>}

      {/* Never shown larger than the original, so small screenshots stay sharp. */}
      <div className="mt-10 sm:mt-14" style={{ maxWidth: images[slug].width }}>
        <Picture
          name={slug}
          alt={project.alt}
          sizes="90vw"
          priority
          className="shot"
          style={{ viewTransitionName: 'project-shot' }}
        />
      </div>

      <div className="project-body">
        <p className="intro-lead">{project.summary}</p>
        <div>
          <ul className="bullets">
            {project.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <h2 className="mt-10 font-semibold">Built with</h2>
          <p className="mt-1">{project.tech}</p>
          <div className="mt-8 flex flex-wrap gap-x-8">
            {project.code && (
              <a href={project.code} target="_blank" rel="noopener" className="link">
                View the code
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener" className="link">
                Watch the demo
              </a>
            )}
          </div>
        </div>
      </div>

      <Link to={`/projects/${next.slug}`} viewTransition className="next">
        <span>Next project</span>
        <span className="heading mt-2 block">{next.title}</span>
      </Link>
    </article>
  );
}
