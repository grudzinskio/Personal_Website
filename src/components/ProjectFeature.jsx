import { Link, useViewTransitionState } from 'react-router-dom';
import images from '../data/images.json';
import { Picture } from './Picture';

/** A project with its image. The image morphs into the project page when opened. */
export function ProjectFeature({ project, sizes, className = '', heading = 'h3' }) {
  const to = `/projects/${project.slug}`;
  const Heading = heading;
  const morphing = useViewTransitionState(to);
  return (
    <article className={className}>
      <Link to={to} viewTransition className="feature">
        <Picture
          name={project.slug}
          alt={project.alt}
          sizes={sizes}
          className="shot"
          style={{
            maxWidth: images[project.slug].width * 1.15, // keep small screenshots sharp
            viewTransitionName: morphing ? 'project-shot' : undefined,
          }}
        />
        <div className="feature-text">
          <Heading className="feature-title">{project.title}</Heading>
          <p className="mt-2 max-w-[44ch] text-lg text-balance">{project.short}</p>
          {project.award && <p className="mt-2 text-balance">{project.award}</p>}
        </div>
      </Link>
    </article>
  );
}
