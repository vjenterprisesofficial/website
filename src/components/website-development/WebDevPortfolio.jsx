import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const baseUrl = import.meta.env.BASE_URL;

const resolveImage = (src) =>
  src && !src.startsWith('http') ? `${baseUrl}${src.replace(/^\//, '')}` : src || '';

const toWebpSrc = (src) =>
  src && !src.startsWith('http') ? src.replace(/\.(png|jpe?g)$/i, '-640.webp') : '';

/**
 * Alternating enterprise-style portfolio showcase displaying verified
 * website development projects from VJ Enterprises Digital Solutions.
 */
export default function WebDevPortfolio({ projects = [] }) {
  if (!projects.length) {
    return null;
  }

  return (
    <div className="wd-showcase-list">
      {projects.map((project, idx) => {
        const imageSrc = resolveImage(project.image);
        const webpSrc = toWebpSrc(imageSrc);
        const isReversed = idx % 2 === 1;

        return (
          <article
            key={project.title}
            className={`wd-showcase-item ${isReversed ? 'is-reversed' : ''}`}
            data-wd-reveal=""
          >
            <div className="wd-showcase-media">
              <div className="wd-showcase-frame">
                <div className="wd-showcase-chrome" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <small>{project.category}</small>
                </div>
                <div className="wd-showcase-img-wrap">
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
            </div>

            <div className="wd-showcase-copy">
              <div className="wd-showcase-meta">
                <span className="wd-showcase-index">0{idx + 1}</span>
                <span className="wd-showcase-cat">{project.category}</span>
              </div>

              <h3>{project.title}</h3>
              <p>{project.description}</p>

              {Array.isArray(project.tech) && project.tech.length > 0 && (
                <div className="wd-showcase-tech" aria-label={`Technologies used for ${project.title}`}>
                  {project.tech.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              )}

              <Link className="wd-showcase-link" to="/portfolio">
                <span>View Project</span>
                <span className="wd-showcase-arrow" aria-hidden="true">
                  <ArrowUpRight size={17} />
                </span>
                <span className="sr-only"> — {project.title}</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
