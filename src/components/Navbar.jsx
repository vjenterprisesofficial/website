import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { navLinks, toolsMenu } from '../assets/siteData.js';

const baseUrl = import.meta.env.BASE_URL;

export default function Navbar({ onGetProposalClick }) {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const isToolsActive = location.pathname.startsWith('/tools');

  useEffect(() => {
    setOpen(false);
    setToolsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setToolsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav className="navbar container" aria-label="Primary navigation">
        <Link className="brand" to="/">
          <img className="brand-logo" src={`${baseUrl}vj-enterprises-logo.png`} width="50" height="50" alt="" />
          <div className="brand-text">
            <div className="brand-name">
              <span>VJ ENTERPRISES</span>
              <span>DIGITAL SOLUTIONS</span>
            </div>
            <span className="brand-tagline">Grow Digitally, Grow Confidently</span>
          </div>
        </Link>

        <div className={`nav-panel ${open ? 'is-open' : ''}`}>
          {navLinks.map((link) => (
            <NavLink key={link.to} className="nav-link" to={link.to}>
              {link.label}
            </NavLink>
          ))}

          <div
            className={`nav-dropdown ${toolsOpen ? 'is-open' : ''}`}
            ref={dropdownRef}
            onMouseEnter={() => {
              if (window.innerWidth > 900) setToolsOpen(true);
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 900) setToolsOpen(false);
            }}
          >
            <button
              type="button"
              className={`nav-link nav-dropdown-trigger ${isToolsActive ? 'active' : ''}`}
              aria-haspopup="true"
              aria-expanded={toolsOpen}
              onClick={() => setToolsOpen((value) => !value)}
            >
              <span>{toolsMenu.label}</span>
              <ChevronDown size={15} className={`nav-dropdown-chevron ${toolsOpen ? 'is-rotated' : ''}`} aria-hidden="true" />
            </button>

            <div className="nav-dropdown-menu" role="menu" aria-label={`${toolsMenu.label} submenu`}>
              {toolsMenu.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  className="nav-dropdown-item"
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <button 
            type="button" 
            className="btn btn-small btn-primary" 
            onClick={onGetProposalClick}
          >
            Get Proposal
          </button>
        </div>

        <div className="nav-actions">
          <button className="icon-btn menu-btn" type="button" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
    </header>
  );
}
