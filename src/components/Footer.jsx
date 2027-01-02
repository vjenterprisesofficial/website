import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { company, navLinks, services, socialLinks, toolsMenu } from '../assets/siteData.js';

const baseUrl = import.meta.env.BASE_URL;

const socialIcons = {
  LinkedIn: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
    </svg>
  ),
  Instagram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
    </svg>
  ),
  Facebook: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  ),
  YouTube: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M10 15l5.19-3L10 9v6Zm11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73Z" />
    </svg>
  ),
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <section className="footer-brand" aria-label="Company information">
          <Link className="brand" to="/">
            <picture>
              <source type="image/webp" srcSet={`${baseUrl}vj-enterprises-logo-128.webp`} />
              <img
                className="brand-logo"
                src={`${baseUrl}vj-enterprises-logo-128.png`}
                width="50"
                height="50"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </picture>
            <div className="brand-text">
              <div className="brand-name">
                <span>VJ ENTERPRISES</span>
                <span>DIGITAL SOLUTIONS</span>
              </div>
              <span className="brand-tagline">Grow Digitally, Grow Confidently</span>
            </div>
          </Link>
          <p>{company.tagline}</p>
          <div className="social-list">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                aria-label={link.label}
                title={link.label}
              >
                {socialIcons[link.label] || link.label}
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2>Quick Links</h2>
          <ul className="footer-list">
            {navLinks.map((link) => (
              <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
            ))}
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions">Terms & Conditions</Link></li>
          </ul>
        </section>

        <section>
          <h2>{toolsMenu.label}</h2>
          <ul className="footer-list">
            {toolsMenu.items.map((tool) => (
              <li key={tool.to}><Link to={tool.to}>{tool.label}</Link></li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Services</h2>
          <ul className="footer-list">
            {services.slice(0, 7).map((service) => (
              <li key={service.slug}>
                <Link
                  to={
                    service.slug === 'website-development'
                      ? '/services/website-development'
                      : '/services'
                  }
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Contact</h2>
          <ul className="footer-list contact-list">
            <li><Mail size={17} aria-hidden="true" />&nbsp;<a href={`mailto:${company.email}`}>{company.email}</a></li>
            <li><Phone size={17} aria-hidden="true" />&nbsp;<a href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a></li>
            <li><MapPin size={17} aria-hidden="true" />&nbsp;<span>{company.address}</span></li>
          </ul>
        </section>
      </div>
      <div className="footer-bottom container">
        <span>Copyright &copy; {new Date().getFullYear()} {company.name}. All rights reserved.</span>
      </div>
    </footer>
  );
}
