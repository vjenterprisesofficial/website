import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const baseUrl = import.meta.env.BASE_URL;

const resolveImage = (src) =>
  src && !src.startsWith('http') ? `${baseUrl}${src.replace(/^\//, '')}` : src || '';

const toWebpSrc = (src) =>
  src && !src.startsWith('http') ? src.replace(/\.(png|jpe?g)$/i, '-640.webp') : '';

/**
 * Reusable portfolio grid displaying verified website development projects.
 * Renders nothing if no projects are provided (never publishes placeholder entries).
 */
export default function WebDevPortfolio({ projects = [] }) {
  if (!projects.length) {
    return null;
  }

  return (
    <div className="wd-portfolio-grid">
      {projects.map((project, idx) => {
        const imageSrc = resolveImage(project.image);
        const webpSrc = toWebpSrc(imageSrc);

        return (
          <article
            key={project.title}
            className="wd-project-card"
            data-wd-reveal=""
            style={{ '--wd-delay': `${(idx % 2) * 80}ms` }}
          >
            <div className="wd-project-media">
              <div className="wd-project-chrome" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="wd-project-img-wrap">
                {imageSrc && (
                  <picture>
                    {webpSrc && <source type="image/webp" srcSet={webpSrc} />}
                    <img
                      src={imageSrc}
                      alt={`${project.title} — ${project.category} project developed by VJ Enterprises Digital Solutions`}
                      width="640"
                      height="400"
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                )}
              </div>
            </div>

            <div className="wd-project-body">
              <span className="wd-project-cat">{project.category}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>

              {Array.isArray(project.tech) && project.tech.length > 0 && (
                <div className="wd-project-tech" aria-label={`Technologies used for ${project.title}`}>
                  {project.tech.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              )}

              <Link className="wd-project-link" to="/portfolio">
                View Project
                <span className="sr-only">: {project.title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
