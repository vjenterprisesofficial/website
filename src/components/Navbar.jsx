'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { navLinks, toolsMenu } from '../assets/siteData.js';

function isRouteActive(pathname, target) {
  if (!pathname) return false;
  const cleanCurrent = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const cleanTarget = target === '/' ? '/' : target.replace(/\/+$/, '');
  if (cleanTarget === '/') return cleanCurrent === '/';
  return cleanCurrent === cleanTarget || cleanCurrent.startsWith(`${cleanTarget}/`);
}

export default function Navbar({ onGetProposalClick }) {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname() || '/';
  const isToolsActive = pathname.startsWith('/tools');

  useEffect(() => {
    setOpen(false);
    setToolsOpen(false);
  }, [pathname]);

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
        <Link className="brand" href="/">
          <picture>
            <source type="image/webp" srcSet="/vj-enterprises-logo-128.webp" />
            <img
              className="brand-logo"
              src="/vj-enterprises-logo-128.png"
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
          {navLinks.map((link) => {
            const active = isRouteActive(pathname, link.to);
            return (
              <Link
                key={link.to}
                className={`nav-link${active ? ' active' : ''}`}
                href={link.to}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            );
          })}

          <div
            className={`nav-dropdown ${toolsOpen ? 'is-open' : ''}`}
            ref={dropdownRef}
            onMouseEnter={() => {
              if (typeof window !== 'undefined' && window.innerWidth > 900) {
                setToolsOpen(true);
              }
            }}
            onMouseLeave={() => {
              if (typeof window !== 'undefined' && window.innerWidth > 900) {
                setToolsOpen(false);
              }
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
              <ChevronDown
                size={15}
                className={`nav-dropdown-chevron ${toolsOpen ? 'is-rotated' : ''}`}
                aria-hidden="true"
              />
            </button>

            <div className="nav-dropdown-menu" role="menu" aria-label={`${toolsMenu.label} submenu`}>
              {toolsMenu.items.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    role="menuitem"
                    className={`nav-dropdown-item${active ? ' active' : ''}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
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
