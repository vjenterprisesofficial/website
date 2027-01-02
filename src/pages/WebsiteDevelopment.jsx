import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Code2,
  GraduationCap,
  Home,
  MapPin,
  RefreshCw,
  Rocket,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  Utensils,
  Wrench,
} from 'lucide-react';
import WebDevSeo from '../components/website-development/WebDevSeo.jsx';
import HeroProposalForm from '../components/website-development/HeroProposalForm.jsx';
import HeroShowcase from '../components/website-development/HeroShowcase.jsx';
import WebDevPortfolio from '../components/website-development/WebDevPortfolio.jsx';
import WebDevFaq from '../components/website-development/WebDevFaq.jsx';
import { company, portfolio, testimonials } from '../assets/siteData.js';
import { trustedBrands } from '../assets/servicesPageData.js';
import {
  WEB_DEV_BENEFITS,
  WEB_DEV_FAQS,
  WEB_DEV_INDUSTRIES,
  WEB_DEV_PROCESS_STEPS,
  WEB_DEV_SERVICES,
  WEB_DEV_TECH_GROUPS,
} from '../assets/websiteDevelopmentData.js';
import '../styles/website-development.css';

const ProposalModal = lazy(() => import('../components/ProposalModal.jsx'));

const baseUrl = import.meta.env.BASE_URL;

const iconMap = {
  Building2,
  Code2,
  ShoppingBag,
  RefreshCw,
  Smartphone,
  Wrench,
  Store,
  Rocket,
  ShoppingCart,
  Briefcase,
  Utensils,
  GraduationCap,
  MapPin,
};

const heroBackdropColumns = [
  [
    'portfolio/swami-connector-640.webp',
    'portfolio/nunchaku-india-640.webp',
    'portfolio/saas-landing-640.webp',
  ],
  [
    'portfolio/karate-bharat-640.webp',
    'portfolio/nunchaku-haryana-640.webp',
    'portfolio/brand-refresh-640.webp',
  ],
  [
    'portfolio/saas-landing-640.webp',
    'portfolio/admin-workflow-640.webp',
    'portfolio/swami-connector-640.webp',
  ],
  [
    'portfolio/seo-growth-640.webp',
    'portfolio/karate-bharat-640.webp',
    'portfolio/nunchaku-india-640.webp',
  ],
];

export default function WebsiteDevelopment() {
  const pageRef = useRef(null);
  const [isProposalOpen, setIsProposalOpen] = useState(false);
  const [selectedServicePreset, setSelectedServicePreset] = useState('');
  const [activeTechCategory, setActiveTechCategory] = useState('All');

  // Verified website development projects only
  const websiteProjects = useMemo(
    () => portfolio.filter((project) => project.category === 'Websites'),
    []
  );

  // Verified website development client testimonials only
  const websiteTestimonials = useMemo(
    () =>
      testimonials.filter(
        (item) =>
          item.name === 'Babul Verma' ||
          item.name === 'R P Sharma' ||
          item.name === 'Rohit'
      ),
    []
  );

  const techCategories = useMemo(
    () => ['All', ...WEB_DEV_TECH_GROUPS.map((g) => g.category)],
    []
  );

  const flattenedTech = useMemo(
    () =>
      WEB_DEV_TECH_GROUPS.flatMap((group) =>
        group.items.map((item) => ({
          ...item,
          category: group.category,
        }))
      ),
    []
  );

  const visibleTech = useMemo(
    () =>
      activeTechCategory === 'All'
        ? flattenedTech
        : flattenedTech.filter((item) => item.category === activeTechCategory),
    [activeTechCategory, flattenedTech]
  );

  const scrollToProposalForm = (servicePreset = '') => {
    if (servicePreset) {
      setSelectedServicePreset(servicePreset);
    }
    const formCard = document.getElementById('wd-proposal-form');
    if (formCard) {
      formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const nameInput = document.getElementById('wd-name');
      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    }
  };

  // Smooth scroll reveal respecting prefers-reduced-motion
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const elements = root.querySelectorAll('[data-wd-reveal]');
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageRef} className="wd-page">
      <WebDevSeo />

      {/* 1. DARK FULL-WIDTH HERO + INLINE PROPOSAL FORM */}
      <section className="wd-hero" aria-labelledby="wd-hero-heading">
        <div className="wd-hero-backdrop" aria-hidden="true">
          {heroBackdropColumns.map((colImages, colIdx) => (
            <div
              key={colIdx}
              className={`wd-hero-bg-col wd-hero-bg-col-${colIdx + 1}`}
            >
              <div className="wd-hero-bg-track">
                {[0, 1].map((copyIdx) =>
                  colImages.map((src, imgIdx) => (
                    <img
                      key={`${colIdx}-${copyIdx}-${imgIdx}`}
                      src={`${baseUrl}${src}`}
                      alt=""
                      loading="eager"
                      decoding="async"
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="wd-hero-overlay" aria-hidden="true" />

        <div className="container">
          <nav className="wd-breadcrumb wd-anim-1" aria-label="Breadcrumb">
            <Link to="/">
              <Home size={14} aria-hidden="true" />
              <span>Home</span>
            </Link>
            <span className="wd-breadcrumb-sep" aria-hidden="true">
              &gt;
            </span>
            <Link to="/services">Services</Link>
            <span className="wd-breadcrumb-sep" aria-hidden="true">
              &gt;
            </span>
            <span aria-current="page">Website Development Services</span>
          </nav>

          <div className="wd-hero-grid">
            <div>
              <p className="wd-hero-eyebrow wd-anim-1">Website Development Services</p>

              <h1 id="wd-hero-heading" className="wd-hero-title wd-anim-2">
                Professional Website Development Services{' '}
                <span>That Help Your Business Grow</span>
              </h1>

              <p className="wd-hero-desc wd-anim-3">
                Build a powerful online presence with professional website development services from VJ Enterprises Digital Solutions. We create responsive, user-friendly, and scalable websites designed around your business goals—from small business website development to custom portals and e-commerce stores.
              </p>

              <div className="wd-hero-links wd-anim-4">
                <a className="wd-hero-link-ghost" href="#wd-portfolio">
                  Explore Our Work <ArrowRight size={16} aria-hidden="true" />
                </a>
                <Link className="wd-hero-link-ghost" to="/contact">
                  Contact Our Team
                </Link>
              </div>
            </div>

            <HeroProposalForm selectedServicePreset={selectedServicePreset} />
          </div>

          <div className="wd-hero-marquee-wrap wd-anim-4" aria-label="Trusted by growing brands and organizations">
            <p className="wd-hero-marquee-label">Trusted by growing brands &amp; organizations</p>
            <div className="wd-hero-marquee">
              <div className="wd-hero-marquee-track">
                {[0, 1].map((copyIdx) => (
                  <ul
                    key={copyIdx}
                    className="wd-hero-marquee-list"
                    aria-hidden={copyIdx === 1 ? 'true' : undefined}
                  >
                    {trustedBrands.map((brand) => (
                      <li key={`${copyIdx}-${brand.name}`} className="wd-hero-marquee-item">
                        <span className="wd-hero-marquee-dot" aria-hidden="true" />
                        <span>{brand.name}</span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WEBSITE DEVELOPMENT SERVICES (6 ENTERPRISE CARDS) */}
      <section className="wd-section" aria-labelledby="wd-services-heading">
        <div className="container">
          <div className="wd-section-head is-center" data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              What We Build
            </p>
            <h2 id="wd-services-heading" className="wd-heading-lg">
              Our Website Development Services
            </h2>
            <p className="wd-lead">
              Explore website development solutions designed to support businesses at different stages of digital growth.
            </p>
          </div>

          <div className="wd-services-grid">
            {WEB_DEV_SERVICES.map((service, idx) => {
              const Icon = iconMap[service.iconName] || Code2;
              return (
                <article
                  key={service.id}
                  className="wd-service-card"
                  data-wd-reveal=""
                  style={{ '--wd-delay': `${(idx % 3) * 60}ms` }}
                >
                  <div className="wd-service-top">
                    <div className="wd-service-icon" aria-hidden="true">
                      <Icon size={23} />
                    </div>
                    <span className="wd-service-idx" aria-hidden="true">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3>{service.title}</h3>
                  <p>{service.description}</p>

                  <ul className="wd-service-list">
                    {service.highlights.map((highlight) => (
                      <li key={highlight}>
                        <Check size={15} aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="wd-service-cta"
                    onClick={() => scrollToProposalForm(service.title)}
                  >
                    {service.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. DARK ALTERNATING PORTFOLIO SHOWCASE */}
      {websiteProjects.length > 0 && (
        <section
          id="wd-portfolio"
          className="wd-section wd-section-dark"
          aria-labelledby="wd-portfolio-heading"
        >
          <div className="wd-portfolio-glow" aria-hidden="true" />
          <div className="container">
            <div className="wd-section-head is-center" data-wd-reveal="">
              <h2 id="wd-portfolio-heading" className="wd-heading-lg">
                Our Website Development Work
              </h2>
            </div>

            <WebDevPortfolio projects={websiteProjects} />
          </div>
        </section>
      )}

      {/* 6. WHY CHOOSE US (STICKY MOCKUP + HAIRLINE BENEFITS) */}
      <section className="wd-section wd-section-tint" aria-labelledby="wd-why-heading">
        <div className="container wd-why-grid">
          <div className="wd-why-sticky" data-wd-reveal="">
            <HeroShowcase />
          </div>

          <div data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              Why Partner With Us
            </p>
            <h2 id="wd-why-heading" className="wd-heading-lg">
              Why Choose VJ Enterprises Digital Solutions?
            </h2>
            <p className="wd-lead">
              A dependable website communicates your value clearly, adapts cleanly to every device, and supports long-term business growth without unnecessary complexity.
            </p>

            <div className="wd-benefits-stack">
              {WEB_DEV_BENEFITS.map((benefit, idx) => (
                <article key={benefit.id} className="wd-benefit-row">
                  <span className="wd-benefit-num" aria-hidden="true">
                    0{idx + 1}
                  </span>
                  <h3>{benefit.title}</h3>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TECHNOLOGIES SECTION (INTERACTIVE FILTER TABS) */}
      <section className="wd-section wd-section-white" aria-labelledby="wd-tech-heading">
        <div className="container">
          <div className="wd-section-head is-split" data-wd-reveal="">
            <div>
              <p className="wd-eyebrow">
                <span className="wd-eyebrow-line" aria-hidden="true" />
                Technology Stack
              </p>
              <h2 id="wd-tech-heading" className="wd-heading-lg">
                Technologies We Work With
              </h2>
            </div>
            <p className="wd-lead">
              We choose the platform that fits your business—whether a custom React build, a flexible WordPress site, or a WooCommerce online store.
            </p>
          </div>

          <div className="wd-tech-tabs" role="tablist" aria-label="Filter technologies by category">
            {techCategories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeTechCategory === category}
                className={`wd-tech-tab ${activeTechCategory === category ? 'is-active' : ''}`}
                onClick={() => setActiveTechCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="wd-tech-logo-grid" role="tabpanel">
            {visibleTech.map((tech) => (
              <div key={`${tech.category}-${tech.name}`} className="wd-tech-logo-cell">
                <div className="wd-tech-logo-wrap">
                  <img
                    src={`${baseUrl}${tech.logo.replace(/^\//, '')}`}
                    alt={`${tech.name} official logo`}
                    width="64"
                    height="64"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="wd-tech-logo-name">{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DARK 5-STEP PROCESS TIMELINE */}
      <section className="wd-section wd-section-dark" aria-labelledby="wd-process-heading">
        <div className="wd-process-glow" aria-hidden="true" />
        <div className="container">
          <div className="wd-section-head is-center" data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              Our Process
            </p>
            <h2 id="wd-process-heading" className="wd-heading-lg">
              Our Website Development Process
            </h2>
            <p className="wd-lead">
              A clear, stage-by-stage workflow that keeps you informed from discovery through launch and agreed support.
            </p>
          </div>

          <ol className="wd-process-list">
            {WEB_DEV_PROCESS_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className="wd-process-step"
                data-wd-reveal=""
                style={{ '--wd-delay': `${idx * 60}ms` }}
              >
                <span className="wd-process-num" aria-hidden="true">
                  {item.step}
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 9. INDUSTRIES SECTION */}
      <section className="wd-section wd-section-tint" aria-labelledby="wd-industries-heading">
        <div className="container">
          <div className="wd-section-head is-center" data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              Business Solutions
            </p>
            <h2 id="wd-industries-heading" className="wd-heading-lg">
              Website Development Solutions for Different Businesses
            </h2>
          </div>

          <div className="wd-industries-grid">
            {WEB_DEV_INDUSTRIES.map((industry, idx) => {
              const Icon = iconMap[industry.iconName] || Building2;
              return (
                <div
                  key={industry.id}
                  className="wd-industry-svg-item"
                  data-wd-reveal=""
                  style={{ '--wd-delay': `${(idx % 4) * 55}ms` }}
                >
                  <div className="wd-industry-svg-wrap" aria-hidden="true">
                    <Icon size={64} strokeWidth={1.55} />
                  </div>
                  <h3>{industry.name}</h3>
                </div>
              );
            })}

            <button
              type="button"
              className="wd-industry-svg-item wd-industry-svg-cta"
              data-wd-reveal=""
              style={{ '--wd-delay': '180ms' }}
              onClick={() => scrollToProposalForm()}
            >
              <div className="wd-industry-svg-wrap" aria-hidden="true">
                <ArrowRight size={56} strokeWidth={1.55} />
              </div>
              <h3>Custom Requirement</h3>
            </button>
          </div>
        </div>
      </section>

      {/* 10. VERIFIED CLIENT REVIEWS */}
      {websiteTestimonials.length > 0 && (
        <section className="wd-section wd-section-white" aria-labelledby="wd-reviews-heading">
          <div className="container">
            <div className="wd-section-head is-center" data-wd-reveal="">
              <p className="wd-eyebrow">
                <span className="wd-eyebrow-line" aria-hidden="true" />
                Client Feedback
              </p>
              <h2 id="wd-reviews-heading" className="wd-heading-lg">
                What Clients Say About Our Website Work
              </h2>
            </div>

            <div className="wd-reviews-grid">
              {websiteTestimonials.map((item, idx) => (
                <figure
                  key={item.name}
                  className="wd-review-card"
                  data-wd-reveal=""
                  style={{ '--wd-delay': `${idx * 70}ms` }}
                >
                  <div className="wd-review-stars" role="img" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }, (_, i) => (
                      <Star key={i} size={15} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote>“{item.quote}”</blockquote>
                  <figcaption>
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 11. STICKY SPLIT FAQ */}
      <section className="wd-section wd-section-tint" aria-labelledby="wd-faq-heading">
        <div className="container wd-faq-layout">
          <div className="wd-faq-sidebar" data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              FAQ
            </p>
            <h2 id="wd-faq-heading" className="wd-heading-lg">
              Frequently Asked Questions About Website Development Services
            </h2>
            <p className="wd-lead">
              Clear answers to help you plan your website scope, technology choices, and post-launch support.
            </p>

            <div className="wd-faq-card">
              <strong>Need clarity on your project?</strong>
              <p>
                Talk directly with our team about your goals, current website, or redesign plans.
              </p>
              <Link className="btn btn-primary" to="/contact" style={{ width: '100%' }}>
                Get a Free Consultation <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <WebDevFaq items={WEB_DEV_FAQS} />
        </div>
      </section>

      {/* 12. FINAL HIGH-CONTRAST CTA */}
      <section className="wd-final-cta" aria-labelledby="wd-cta-heading">
        <div className="container">
          <div className="wd-cta-box" data-wd-reveal="">
            <div className="wd-cta-inner">
              <div>
                <p className="wd-eyebrow">
                  <span className="wd-eyebrow-line" aria-hidden="true" />
                  Let&apos;s Build Together
                </p>
                <h2 id="wd-cta-heading">
                  Ready to Build a Professional Website for Your Business?
                </h2>
                <p>
                  Let&apos;s create a website that reflects your brand and supports your business goals—with responsive layouts, clear messaging, and an SEO-friendly foundation.
                </p>
              </div>

              <div className="wd-cta-actions">
                <button
                  type="button"
                  className="btn btn-primary wd-btn-lg"
                  onClick={() => setIsProposalOpen(true)}
                >
                  Request a Free Quote <ArrowRight size={18} aria-hidden="true" />
                </button>
                <Link className="wd-cta-btn-secondary" to="/contact">
                  Contact Our Team
                </Link>
              </div>
            </div>

            <div className="wd-cta-links">
              <span>Explore more from {company.shortName}:</span>
              <Link to="/services">All Digital Services</Link>
              <Link to="/blog/choosing-the-right-wordpress-development-agency">
                WordPress Development Guide
              </Link>
              <Link to="/tools/whois-lookup">Free WHOIS Lookup Tool</Link>
            </div>
          </div>
        </div>
      </section>

      {isProposalOpen && (
        <Suspense fallback={null}>
          <ProposalModal
            isOpen={isProposalOpen}
            onClose={() => setIsProposalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
