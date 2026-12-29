import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';

const baseUrl = import.meta.env.BASE_URL;

const toWebpPath = (src) =>
  src && !src.startsWith('http') ? src.replace(/\.(png|jpe?g)$/i, '-640.webp') : '';

export default function PortfolioCard({ project }) {
  const imageSrc = project.image
    ? project.image.startsWith('http')
      ? project.image
      : `${baseUrl}${project.image.replace(/^\//, '')}`
    : '';
  const webpSrc = toWebpPath(imageSrc);

  return (
    <article className="portfolio-card">
      <div className="project-visual" style={{ '--project-accent': project.accent }}>
        <div className="browser-bar" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {imageSrc ? (
          <picture>
            {webpSrc && <source type="image/webp" srcSet={webpSrc} />}
            <img
              className="project-screenshot"
              src={imageSrc}
              alt={`${project.title} — ${project.category} project preview`}
              width="640"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </picture>
        ) : (
          <div className="project-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
      <div className="portfolio-content">
        <span className="tag">{project.category}</span>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="tech-list">
          {project.tech.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className="portfolio-links">
          {project.url && (
            <a
              className="text-link"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
          <Link className="text-link" to="/portfolio">
            View Project Details
            <span className="sr-only"> for {project.title}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
