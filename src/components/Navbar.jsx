import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { navLinks } from '../assets/siteData.js';

const baseUrl = import.meta.env.BASE_URL;

export default function Navbar({ onGetProposalClick }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav className="navbar container" aria-label="Primary navigation">
        <Link className="brand" to="/">
          <picture>
            <source type="image/webp" srcSet={`${baseUrl}vj-enterprises-logo-128.webp`} />
            <img
              className="brand-logo"
              src={`${baseUrl}vj-enterprises-logo-128.png`}
              width="50"
              height="50"
              alt=""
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

        <div id="primary-nav-panel" className={`nav-panel ${open ? 'is-open' : ''}`}>
          {navLinks.map((link) => (
            <NavLink key={link.to} className="nav-link" to={link.to}>
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="btn btn-small btn-primary"
            onClick={onGetProposalClick}
          >
            Get Proposal
          </button>
        </div>

        <div className="nav-actions">
          <button
            className="icon-btn menu-btn"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="primary-nav-panel"
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
