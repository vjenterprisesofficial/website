import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  GraduationCap,
  MapPin,
  RefreshCw,
  Rocket,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Store,
  Utensils,
  Wrench,
} from 'lucide-react';
import WebDevSeo from '../components/website-development/WebDevSeo.jsx';
import HeroShowcase from '../components/website-development/HeroShowcase.jsx';
import WebDevPortfolio from '../components/website-development/WebDevPortfolio.jsx';
import WebDevFaq from '../components/website-development/WebDevFaq.jsx';
import { company, portfolio, testimonials } from '../assets/siteData.js';
import {
  WEB_DEV_BENEFITS,
  WEB_DEV_FAQS,
  WEB_DEV_INDUSTRIES,
  WEB_DEV_PROCESS_STEPS,
  WEB_DEV_SERVICES,
  WEB_DEV_TECH_GROUPS,
  WEB_DEV_TRUST_PILLARS,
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

export default function WebsiteDevelopment() {
  const pageRef = useRef(null);
  const [isProposalOpen, setIsProposalOpen] = useState(false);

  // Only show verified website development projects from existing siteData
  const websiteProjects = useMemo(
    () => portfolio.filter((project) => project.category === 'Websites'),
    []
  );

  // Only show verified web-development testimonials from existing siteData
  const websiteTestimonials = useMemo(
    () =>
      testimonials.filter(
        (item) =>
          item.name === 'Babul Verma' || item.name === 'Rohit'
      ),
    []
  );

  // Subtle GPU-friendly scroll reveal respecting prefers-reduced-motion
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
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageRef} className="wd-page">
      <WebDevSeo />

      {/* 1. HERO SECTION */}
      <section className="wd-hero" aria-labelledby="wd-hero-heading">
        <div className="container">
          <nav className="wd-breadcrumb wd-anim-1" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/services">Services</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Website Development Services</span>
          </nav>

          <div className="wd-hero-grid">
            <div>
              <p className="wd-hero-badge wd-anim-1">
                <span className="wd-hero-dot" aria-hidden="true" />
                Website Development Services
              </p>

              <h1 id="wd-hero-heading" className="wd-hero-title wd-anim-2">
                Professional Website Development Services{' '}
                <span className="wd-hero-accent">That Help Your Business Grow</span>
              </h1>

              <div className="wd-hero-copy wd-anim-3">
                <p>
                  Build a powerful online presence with professional website development services from VJ Enterprises Digital Solutions.
                </p>
                <p>
                  We create responsive, user-friendly, and scalable websites designed around your business goals—from small business website development to custom portals and e-commerce builds.
                </p>
              </div>

              <div className="wd-hero-actions wd-anim-4">
                <Link className="btn btn-primary wd-hero-btn-primary" to="/contact">
                  Get a Free Consultation <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a className="btn btn-secondary wd-hero-btn-secondary" href="#wd-portfolio">
                  Explore Our Work
                </a>
              </div>

              <ul className="wd-hero-proof wd-anim-4" aria-label="Core development standards">
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>Responsive across devices</span>
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>SEO-friendly structure</span>
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>Clean, maintainable code</span>
                </li>
              </ul>
            </div>

            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* 2. TRUST SECTION */}
      <section className="wd-section wd-section-dark" aria-labelledby="wd-trust-heading">
        <div className="wd-trust-glow" aria-hidden="true" />
        <div className="container">
          <div className="wd-section-head is-split" data-wd-reveal="">
            <div>
              <p className="wd-eyebrow">
                <span className="wd-eyebrow-line" aria-hidden="true" />
                Trusted Approach
              </p>
              <h2 id="wd-trust-heading" className="wd-heading-lg">
                Your Partner for Professional Website Development
              </h2>
            </div>
            <p className="wd-lead">
              As a practical website development company serving businesses across India, VJ Enterprises Digital Solutions pairs clean front-end engineering with thoughtful UX and transparent communication.
            </p>
          </div>

          <div className="wd-trust-grid">
            {WEB_DEV_TRUST_PILLARS.map((pillar, idx) => (
              <article
                key={pillar.id}
                className="wd-trust-card"
                data-wd-reveal=""
                style={{ '--wd-delay': `${idx * 60}ms` }}
              >
                <span className="wd-trust-num" aria-hidden="true">
                  0{idx + 1}
                </span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </article>
            ))}
          </div>

          {websiteTestimonials.length > 0 && (
            <div className="wd-trust-bar" data-wd-reveal="">
              <div>
                <p className="wd-trust-bar-label">Client Feedback</p>
                <p className="wd-trust-bar-title">
                  Feedback from organizations we have built websites for
                </p>
              </div>
              <div className="wd-quote-strip">
                {websiteTestimonials.map((item) => (
                  <figure key={item.name} className="wd-mini-quote">
                    <blockquote>“{item.quote}”</blockquote>
                    <figcaption>
                      <strong>{item.name}</strong>
                      <span>{item.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. WEBSITE DEVELOPMENT SERVICES */}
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
                    onClick={() => setIsProposalOpen(true)}
                  >
                    {service.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="wd-section wd-section-tint" aria-labelledby="wd-why-heading">
        <div className="container wd-why-grid">
          <div className="wd-why-visual" data-wd-reveal="">
            <div className="wd-arch-card">
              <div className="wd-arch-head">
                <span>Modern Web Architecture</span>
                <span>{company.shortName}</span>
              </div>
              <div className="wd-arch-img">
                <picture>
                  <source type="image/webp" srcSet={`${baseUrl}portfolio/saas-landing-640.webp`} />
                  <img
                    src={`${baseUrl}portfolio/saas-landing.png`}
                    alt="Clean modern business website interface demonstrating clear typography and user-centered layout"
                    width="640"
                    height="400"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
              <div className="wd-arch-pillars">
                <div>
                  <strong>Clarity</strong>
                  <span>Structured UX</span>
                </div>
                <div>
                  <strong>Speed</strong>
                  <span>Lean assets</span>
                </div>
                <div>
                  <strong>Growth</strong>
                  <span>SEO-ready base</span>
                </div>
              </div>
            </div>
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
              A dependable website does more than look modern—it communicates your value clearly, loads smoothly on every screen, and supports long-term business growth.
            </p>

            <div className="wd-benefits-list">
              {WEB_DEV_BENEFITS.map((benefit) => (
                <article key={benefit.id} className="wd-benefit-item">
                  <div className="wd-benefit-head">
                    <span className="wd-benefit-check" aria-hidden="true">
                      <Check size={14} />
                    </span>
                    <h3>{benefit.title}</h3>
                  </div>
                  <p>{benefit.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. TECHNOLOGIES SECTION */}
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
              We select the right platform for your business—whether a custom React build, a flexible WordPress website, or a WooCommerce storefront—so your site stays maintainable.
            </p>
          </div>

          <div className="wd-tech-groups">
            {WEB_DEV_TECH_GROUPS.map((group, idx) => (
              <article
                key={group.category}
                className="wd-tech-group"
                data-wd-reveal=""
                style={{ '--wd-delay': `${idx * 70}ms` }}
              >
                <div className="wd-tech-group-head">
                  <h3>{group.category}</h3>
                  <p>{group.description}</p>
                </div>

                <div className="wd-tech-grid">
                  {group.items.map((tech) => (
                    <div key={tech.name} className="wd-tech-card">
                      <strong>{tech.name}</strong>
                      <span>{tech.role}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PORTFOLIO SECTION */}
      {websiteProjects.length > 0 && (
        <section id="wd-portfolio" className="wd-section" aria-labelledby="wd-portfolio-heading">
          <div className="container">
            <div className="wd-section-head is-split" data-wd-reveal="">
              <div>
                <p className="wd-eyebrow">
                  <span className="wd-eyebrow-line" aria-hidden="true" />
                  Selected Projects
                </p>
                <h2 id="wd-portfolio-heading" className="wd-heading-lg">
                  Our Website Development Work
                </h2>
              </div>
              <div>
                <p className="wd-lead" style={{ marginBottom: '14px' }}>
                  Explore real websites and portals developed by our team for associations, organizations, and B2B businesses.
                </p>
                <Link className="text-link" to="/portfolio">
                  Browse full portfolio <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <WebDevPortfolio projects={websiteProjects} />
          </div>
        </section>
      )}

      {/* 7. DEVELOPMENT PROCESS */}
      <section className="wd-section wd-section-dark" aria-labelledby="wd-process-heading">
        <div className="wd-process-glow" aria-hidden="true" />
        <div className="container">
          <div className="wd-section-head is-center" data-wd-reveal="">
            <p className="wd-eyebrow">
              <span className="wd-eyebrow-line" aria-hidden="true" />
              How We Work
            </p>
            <h2 id="wd-process-heading" className="wd-heading-lg">
              Our Website Development Process
            </h2>
            <p className="wd-lead">
              A clear, structured workflow that keeps business owners informed from initial discovery through launch and post-launch support.
            </p>
          </div>

          <ol className="wd-process-list">
            {WEB_DEV_PROCESS_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className="wd-process-step"
                data-wd-reveal=""
                style={{ '--wd-delay': `${idx * 65}ms` }}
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

      {/* 8. INDUSTRIES SECTION */}
      <section className="wd-section wd-section-tint" aria-labelledby="wd-industries-heading">
        <div className="container">
          <div className="wd-section-head is-split" data-wd-reveal="">
            <div>
              <p className="wd-eyebrow">
                <span className="wd-eyebrow-line" aria-hidden="true" />
                Business Solutions
              </p>
              <h2 id="wd-industries-heading" className="wd-heading-lg">
                Website Development Solutions for Different Businesses
              </h2>
            </div>
            <p className="wd-lead">
              Whether you need business website development, an online storefront, or custom website development tailored to your workflows, we structure pages around how your customers browse and enquire.
            </p>
          </div>

          <div className="wd-industries-grid">
            {WEB_DEV_INDUSTRIES.map((industry, idx) => {
              const Icon = iconMap[industry.iconName] || Building2;
              return (
                <article
                  key={industry.id}
                  className="wd-industry-card"
                  data-wd-reveal=""
                  style={{ '--wd-delay': `${(idx % 4) * 55}ms` }}
                >
                  <div className="wd-industry-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3>{industry.name}</h3>
                  <p>{industry.description}</p>
                </article>
              );
            })}

            <article
              className="wd-industry-card wd-industry-cta-card"
              data-wd-reveal=""
              style={{ '--wd-delay': '180ms' }}
            >
              <div>
                <h3>Have a Unique Requirement?</h3>
                <p>
                  Share your goals and we will suggest the right structure and platform for your website.
                </p>
              </div>
              <Link className="text-link" to="/contact" style={{ marginTop: '18px' }}>
                Discuss your project <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 9. FAQ SECTION */}
      <section className="wd-section wd-section-white" aria-labelledby="wd-faq-heading">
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
              Practical answers to help you plan your website scope, technology choices, and ongoing support.
            </p>

            <div className="wd-faq-card">
              <strong>Need clarity on your project?</strong>
              <p>
                Talk with our team about your goals, current website, or redesign plans.
              </p>
              <Link className="btn btn-primary" to="/contact" style={{ width: '100%' }}>
                Get a Free Consultation <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <WebDevFaq items={WEB_DEV_FAQS} />
        </div>
      </section>

      {/* 10. FINAL CTA SECTION */}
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
                  className="btn btn-primary wd-hero-btn-primary"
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
