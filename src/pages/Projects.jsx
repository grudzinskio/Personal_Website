import { Link } from 'react-router-dom';
import { Picture } from '../components/Picture';
import { ProjectFeature } from '../components/ProjectFeature';
import site from '../data/site.json';
import { useTitle } from '../lib/useTitle';

const featured = site.projects.filter((project) => project.featured);
const more = site.projects.filter((project) => !project.featured);

export function Projects() {
  useTitle('Projects');
  return (
    <div className="wrap page">
      <h1 className="page-title">Projects</h1>
      <p className="page-intro">Hackathon, internship and class projects, mostly in machine learning.</p>

      <div className="mt-14 grid gap-20 sm:mt-20 sm:gap-28">
        {featured.map((project) => (
          <ProjectFeature
            key={project.slug}
            project={project}
            sizes="(min-width: 768px) 55vw, 90vw"
            className="feature-split"
            heading="h2"
          />
        ))}
      </div>

      <h2 className="heading mt-28 sm:mt-40">More projects</h2>
      <ul className="mt-10 sm:mt-16">
        {more.map((project) => (
          <li key={project.slug} className="row">
            <Link to={`/projects/${project.slug}`} viewTransition className="more-link">
              <Picture name={project.slug} alt="" sizes="160px" className="thumb" />
              <span>
                <span className="row-title">{project.title}</span>
                <span className="mt-1 block text-lg">{project.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
