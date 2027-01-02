import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import SEO from '../components/SEO.jsx';
import { company, services, testimonials } from '../assets/siteData.js';
import { blogPosts } from '../assets/blogData.js';
import {
  engagementModels,
  industrySectors,
  serviceFaqs,
  serviceHeroStats,
  serviceLines,
  timelineSteps,
  trustedBrands,
  workStripSamples,
} from '../assets/servicesPageData.js';
import { submitContactForm } from '../api/contactService.js';
import '../styles/services.css';

const baseUrl = import.meta.env.BASE_URL;

const resolveAsset = (path) =>
  path.startsWith('http') ? path : `${baseUrl}${path.replace(/^\//, '')}`;

const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

export default function Services() {
  const pageRef = useRef(null);
  const stackRef = useRef(null);
  const jumpNavRef = useRef(null);
  const [activeLineId, setActiveLineId] = useState(serviceLines[0].id);
  const [caseIndex, setCaseIndex] = useState(0);
  const [isCasePaused, setIsCasePaused] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Project scoping form state
  const [selectedService, setSelectedService] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [sourceChannel, setSourceChannel] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });

  const activeReview = testimonials[reviewIndex];
  const reviewStars = useMemo(
    () => Array.from({ length: activeReview.rating }, (_, idx) => idx),
    [activeReview.rating]
  );

  // IntersectionObserver for smooth GPU-friendly scroll reveal animations
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const elements = root.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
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
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Scroll-driven sticky card stacking depth + active pill sync
  useEffect(() => {
    const stackEl = stackRef.current;
    if (!stackEl) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const updateStack = () => {
      rafId = 0;
      const cards = Array.from(stackEl.querySelectorAll('.srv-band'));
      if (!cards.length) return;

      const isDesktop = window.innerWidth >= 900;
      const shouldStack = !prefersReduced;

      if (!shouldStack) {
        cards.forEach((card) => {
          card.style.removeProperty('--stack-scale');
          card.style.removeProperty('--stack-brightness');
        });
        return;
      }

      const headerHeight = 72;
      const baseTop = isDesktop ? 76 : 12;
      const cascadeStep = isDesktop ? 12 : 8;
      let currentActiveIdx = 0;

      cards.forEach((card, idx) => {
        const stickyTop = headerHeight + baseTop + idx * cascadeStep;
        const rect = card.getBoundingClientRect();
        if (rect.top <= stickyTop + 48) {
          currentActiveIdx = idx;
        }
      });

      cards.forEach((card, idx) => {
        const nextCard = cards[idx + 1];
        if (!nextCard) {
          card.style.setProperty('--stack-scale', '1');
          card.style.setProperty('--stack-brightness', '1');
          return;
        }

        const currentStickyTop = headerHeight + baseTop + idx * cascadeStep;
        const nextStickyTop = headerHeight + baseTop + (idx + 1) * cascadeStep;
        const nextRect = nextCard.getBoundingClientRect();
        const travel = Math.max(1, card.offsetHeight);
        // Progress 0 -> 1 as nextCard rises from 1 card height below up to its sticky slot
        const distance = nextRect.top - nextStickyTop;
        const rawProgress = 1 - Math.min(Math.max(distance / travel, 0), 1);

        // Also factor in how many cards above are already stacked for layered depth
        const cardRect = card.getBoundingClientRect();
        const isStuck = cardRect.top <= currentStickyTop + 4;
        const depthBehind = Math.max(0, currentActiveIdx - idx - (rawProgress > 0.2 ? 0 : 1));
        const scale = isStuck
          ? Math.max(0.9, 1 - rawProgress * 0.038 - depthBehind * 0.015)
          : 1;
        const brightness = isStuck
          ? Math.max(0.88, 1 - rawProgress * 0.035 - depthBehind * 0.02)
          : 1;

        card.style.setProperty('--stack-scale', scale.toFixed(4));
        card.style.setProperty('--stack-brightness', brightness.toFixed(4));
      });

      const nextActiveId = serviceLines[currentActiveIdx]?.id;
      if (nextActiveId) {
        setActiveLineId((prev) => (prev === nextActiveId ? prev : nextActiveId));
      }
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateStack);
      }
    };

    updateStack();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  // Keep active jump pill centered inside mobile horizontal pill bar
  useEffect(() => {
    const navEl = jumpNavRef.current;
    if (!navEl || navEl.scrollWidth <= navEl.clientWidth) return;
    const activePill = navEl.querySelector('.srv-jump-pill.active');
    if (!activePill) return;
    const targetLeft =
      activePill.offsetLeft - navEl.clientWidth / 2 + activePill.offsetWidth / 2;
    navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeLineId]);

  // Auto-advance single case study card smoothly
  useEffect(() => {
    if (isCasePaused) return undefined;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      setCaseIndex((prev) => (prev + 1) % workStripSamples.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isCasePaused]);

  // Auto-advance client spotlight smoothly
  useEffect(() => {
    const timer = window.setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const scrollToScoping = (presetService = '') => {
    if (presetService) {
      setSelectedService(presetService);
    }
    const el = document.getElementById('srv-contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToService = (id, targetIdx) => {
    setActiveLineId(id);
    const stackEl = stackRef.current;
    if (!stackEl) return;

    const cards = Array.from(stackEl.querySelectorAll('.srv-band'));
    if (!cards[targetIdx]) return;

    const headerHeight = 72;
    const computedStyle = window.getComputedStyle(stackEl);
    const stackGap = parseFloat(computedStyle.rowGap || computedStyle.gap || '40') || 40;
    const stackDocTop = stackEl.getBoundingClientRect().top + window.scrollY;

    let offsetBefore = 0;
    for (let i = 0; i < targetIdx; i += 1) {
      offsetBefore += cards[i].offsetHeight + stackGap;
    }

    const isDesktop = window.innerWidth >= 900;
    const stickyTop = headerHeight + (isDesktop ? 76 + targetIdx * 12 : 12 + targetIdx * 8);

    window.scrollTo({
      top: Math.max(0, stackDocTop + offsetBefore - stickyTop + 4),
      behavior: 'smooth',
    });
  };

  const handleScopingSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormStatus({ type: '', message: '' });

    const form = e.target;
    const rawMessage = form.message.value.trim();
    const contextParts = [];
    if (form.company.value.trim()) {
      contextParts.push(`Company: ${form.company.value.trim()}`);
    }
    if (budgetRange) {
      contextParts.push(`Budget: ${budgetRange}`);
    }
    if (sourceChannel) {
      contextParts.push(`Source: ${sourceChannel}`);
    }

    const enrichedMessage =
      contextParts.length > 0
        ? `${rawMessage}\n\n[${contextParts.join(' | ')}]`
        : rawMessage;

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      service: selectedService || form.service.value,
      message: enrichedMessage,
      formType: 'services_scoping',
    };

    const result = await submitContactForm(payload);

    if (result.success) {
      setFormStatus({
        type: 'success',
        message:
          'Thank you! Your project brief is with our team. Expect a reply within 12 hours with next steps.',
      });
      form.reset();
      setSelectedService('');
      setBudgetRange('');
      setSourceChannel('');
    } else {
      setFormStatus({
        type: 'error',
        message: result.error || 'Unable to submit your enquiry. Please try again.',
      });
    }

    setFormLoading(false);
  };

  const primaryPost = blogPosts[0];
  const guides = [
    ...(primaryPost
      ? [
        {
          category: primaryPost.category,
          readTime: primaryPost.readTime,
          title: primaryPost.title,
          excerpt: primaryPost.excerpt,
          to: `/blog/${primaryPost.slug}`,
          cta: 'Read article',
        },
      ]
      : []),
    {
      category: 'Case Studies',
      readTime: 'Portfolio',
      title: 'How custom web portals & ad funnels translate into measurable client growth',
      excerpt:
        'Explore real deployments across national sports registries, industrial B2B catalogs, and high-intent financial lead generation.',
      to: '/portfolio',
      cta: 'Explore portfolio',
    },
    {
      category: 'Project Scoping',
      readTime: '48h Turnaround',
      title: 'Fixed-scope build vs. monthly growth plan: picking the right engagement model',
      excerpt:
        'Not sure whether to start with a website rebuild, SEO foundation, or paid ads? Share your goal and get a clear scope in 48 hours.',
      to: '#srv-contact',
      cta: 'Request scope call',
      isAnchor: true,
    },
  ];

  return (
    <div ref={pageRef} className="srv-page">
      <SEO
        title="Services"
        description="Full-service website development, web apps, technical SEO, Google & Meta Ads, social media, video editing, and branding from VJ Enterprises Digital Solutions."
        path="/services"
        schema={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'VJ Enterprises Digital Solutions Services',
            itemListElement: services.map((service, index) => ({
              '@type': 'Service',
              position: index + 1,
              name: service.title,
              description: service.description,
              provider: {
                '@type': 'Organization',
                name: company.name,
                url: company.domain,
              },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: serviceFaqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${company.domain}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Services',
                item: `${company.domain}/services/`,
              },
            ],
          },
        ]}
      />

      {/* 1. HERO */}
      <section className="srv-hero">
        <div className="container">
          <nav className="srv-breadcrumb srv-hero-anim" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Services</span>
          </nav>

          <div className="srv-hero-grid">
            <div>
              <div className="srv-hero-pill srv-hero-anim">
                <span className="srv-pulse-dot" aria-hidden="true" />
                Six Integrated Capabilities
              </div>

              <h1 className="srv-hero-anim-2">
                Web engineering, design &amp; growth services from{' '}
                <span className="srv-gradient-text">one unified team.</span>
              </h1>

              <p className="srv-hero-lead srv-hero-anim-3">
                VJ Enterprises Digital Solutions brings websites, custom web apps, SEO, Google &amp; Meta ads, video production, and branding under one roof—delivered as fixed-scope projects, monthly growth plans, or dedicated retainers.
              </p>

              <div className="srv-hero-actions srv-hero-anim-4">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToScoping()}
                >
                  Start a project <ArrowRight size={18} />
                </button>
                <a className="btn btn-secondary" href="#srv-lines">
                  Explore service lines
                </a>
              </div>
            </div>

            <div className="srv-hero-metrics srv-hero-anim-4">
              {serviceHeroStats.map((stat) => (
                <div key={stat.label} className="srv-metric-card">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CASE STUDIES — ONE CARD AT A TIME SHOWCASE */}
      <section
        className="srv-work-strip"
        aria-label="Interfaces and campaigns crafted by our team"
        onMouseEnter={() => setIsCasePaused(true)}
        onMouseLeave={() => setIsCasePaused(false)}
      >
        <div className="container srv-case-stage">
          <div className="srv-case-info">
            <p className="eyebrow">Selected Work</p>
            <h2>Interfaces &amp; campaigns crafted by our team</h2>
            <p className="srv-case-sub">
              Real web portals, conversion landing pages, and paid growth campaigns built for measurable business impact.
            </p>

            <div className="srv-case-controls">
              <div className="srv-case-arrows">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous case study"
                  onClick={() =>
                    setCaseIndex((prev) => (prev - 1 + workStripSamples.length) % workStripSamples.length)
                  }
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="srv-case-counter">
                  {String(caseIndex + 1).padStart(2, '0')} / {String(workStripSamples.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Next case study"
                  onClick={() => setCaseIndex((prev) => (prev + 1) % workStripSamples.length)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <Link className="srv-strip-more" to="/portfolio">
                See all case studies <ArrowRight size={16} />
              </Link>
            </div>

            <div className="srv-case-dots" role="tablist" aria-label="Case study slides">
              {workStripSamples.map((sample, idx) => (
                <button
                  key={sample.title}
                  type="button"
                  role="tab"
                  aria-selected={caseIndex === idx}
                  aria-label={`View ${sample.title}`}
                  className={`srv-case-dot ${caseIndex === idx ? 'is-active' : ''}`}
                  onClick={() => setCaseIndex(idx)}
                />
              ))}
            </div>
          </div>

          <div className="srv-case-deck" aria-live="polite">
            {(() => {
              const activeSample = workStripSamples[caseIndex];
              return (
                <Link key={activeSample.title} to="/portfolio" className="srv-case-card">
                  <div className="srv-case-thumb">
                    <img
                      src={resolveAsset(activeSample.image)}
                      alt={activeSample.title}
                    />
                    <span className="srv-work-badge">{activeSample.metric}</span>
                  </div>
                  <div className="srv-case-meta">
                    <div>
                      <span>{activeSample.category}</span>
                      <strong>{activeSample.title}</strong>
                    </div>
                    <span className="srv-case-go" aria-hidden="true">
                      <ArrowRight size={18} />
                    </span>
                  </div>
                  {!isCasePaused && (
                    <span key={`prog-${caseIndex}`} className="srv-case-progress" aria-hidden="true" />
                  )}
                </Link>
              );
            })()}
          </div>
        </div>
      </section>

      {/* 3. TRUSTED BRANDS & ORGANIZATIONS */}
      <section className="srv-clients" aria-labelledby="srv-clients-title">
        <div className="container">
          <div className="srv-clients-head" data-reveal="">
            <div>
              <p className="eyebrow">Trusted Partners</p>
              <h2 id="srv-clients-title">Trusted by growing brands &amp; organizations</h2>
            </div>
            <div className="srv-clients-pill">
              <BadgeCheck size={17} />
              <span>5.0 Verified Client Delivery</span>
            </div>
          </div>

          <ul className="srv-brand-grid">
            {trustedBrands.map((brand, idx) => (
              <li
                key={brand.name}
                className="srv-brand-card"
                data-reveal=""
                style={{ '--reveal-delay': `${(idx % 4) * 65}ms` }}
              >
                <div className="srv-brand-top">
                  <span className="srv-brand-emblem" aria-hidden="true">
                    {brand.initials}
                  </span>
                  <span className="srv-brand-sector">{brand.sector}</span>
                </div>
                <h3>{brand.name}</h3>
                <p>{brand.work}</p>
              </li>
            ))}
          </ul>

          <div className="srv-clients-foot" data-reveal="">
            <span>Pan-India Digital Delivery</span>
            <span>Websites, Portals &amp; Paid Growth</span>
            <span>Long-Term Partner Retention</span>
          </div>
        </div>
      </section>

      {/* 4. SIX SERVICE LINES, ONE TEAM */}
      <section id="srv-lines" className="srv-lines-section" aria-labelledby="srv-lines-title">
        <div className="container">
          <div className="srv-lines-header" data-reveal="">
            <div>
              <p className="eyebrow">Capabilities</p>
              <h2 id="srv-lines-title">Six service lines, one team</h2>
            </div>
            <p style={{ color: 'var(--muted)', maxWidth: '460px', margin: 0 }}>
              Start with a single specialized capability or combine engineering, creative, and paid growth into one cohesive roadmap.
            </p>
          </div>

          <nav ref={jumpNavRef} className="srv-jump-nav" aria-label="Service line navigation">
            {serviceLines.map((line, idx) => (
              <button
                key={line.id}
                type="button"
                className={`srv-jump-pill ${activeLineId === line.id ? 'active' : ''}`}
                onClick={() => handleJumpToService(line.id, idx)}
              >
                <span>{line.index}</span>
                {line.title.split(':')[0].split('&')[0].trim()}
              </button>
            ))}
          </nav>

          <ol ref={stackRef} className="srv-stack">
            {serviceLines.map((line, idx) => (
              <li
                key={line.id}
                id={line.id}
                className="srv-band"
                style={{ '--band-i': idx }}
              >
                <div className="srv-band-copy">
                  <span className="srv-band-index" aria-hidden="true">
                    {line.index}
                  </span>
                  <h3>{line.title}</h3>
                  <p>{line.description}</p>

                  <ul className="srv-cap-list" aria-label={`${line.title} capabilities`}>
                    {line.capabilities.map((cap) => (
                      <li key={cap}>
                        <button
                          type="button"
                          className="srv-cap-chip"
                          onClick={() => scrollToScoping(line.serviceValue)}
                        >
                          {cap}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="srv-band-actions">
                    {line.detailPath ? (
                      <>
                        <Link className="srv-band-cta" to={line.detailPath}>
                          {line.ctaLabel} <ArrowRight size={17} />
                        </Link>
                        <button
                          type="button"
                          className="text-link"
                          style={{ background: 'none', border: 0, padding: '8px 4px' }}
                          onClick={() => scrollToScoping(line.serviceValue)}
                        >
                          Request a quote <ArrowRight size={15} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="srv-band-cta"
                        onClick={() => scrollToScoping(line.serviceValue)}
                      >
                        {line.ctaLabel} <ArrowRight size={17} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="srv-band-well">
                  <div className="srv-well-chrome">
                    <div className="srv-well-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="srv-well-stat">
                      <i>{line.badgeLabel}:</i> {line.badgeValue}
                    </span>
                  </div>
                  <div className="srv-well-frame">
                    <img
                      src={resolveAsset(line.image)}
                      alt={line.imageAlt}
                      loading="lazy"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. GETTING STARTED — DARK TIMELINE BAND */}
      <section id="srv-start" className="srv-timeline-band" aria-labelledby="srv-start-title">
        <div className="srv-timeline-glow" aria-hidden="true" />
        <div className="container">
          <div className="srv-timeline-intro" data-reveal="">
            <p className="eyebrow">Getting started</p>
            <h2 id="srv-start-title">From first conversation to delivery</h2>
            <p>A clear clock from the moment you contact us.</p>
          </div>

          <ol className="srv-timeline" data-reveal="">
            <div className="srv-timeline-track" aria-hidden="true">
              <span className="srv-timeline-fill" />
            </div>

            {timelineSteps.map((step, idx) => (
              <li
                key={step.index}
                className="srv-tstep"
                style={{ '--reveal-delay': `${idx * 100}ms` }}
              >
                <p className="srv-tstep-time">
                  <span className="srv-tstep-figure">{step.figure}</span>
                  <span className="srv-tstep-unit">{step.unit}</span>
                </p>
                <span className="srv-tstep-node" aria-hidden="true" />
                <p className="srv-tstep-when">{step.when}</p>
                <h3>
                  <span className="srv-tstep-idx">{step.index}</span>
                  {step.title}
                </h3>
                <p className="srv-tstep-copy">{step.description}</p>
                <ul className="srv-tstep-outputs">
                  {step.outputs.map((out) => (
                    <li key={out}>{out}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. THREE ENGAGEMENT MODELS */}
      <section id="srv-models" className="srv-models" aria-labelledby="srv-models-title">
        <div className="container">
          <div className="section-header" data-reveal="">
            <p className="eyebrow">Engagement Models</p>
            <h2 id="srv-models-title">Three ways to work with us, and when each fits</h2>
            <p>
              A project ships a finished system, a growth plan brings qualified enquiries, and a retainer keeps your product evolving.
            </p>
          </div>

          <div className="srv-models-grid">
            {engagementModels.map((model, idx) => {
              const Icon = model.icon;
              return (
                <article
                  key={model.index}
                  className="srv-model-card"
                  data-reveal=""
                  style={{ '--reveal-delay': `${idx * 80}ms` }}
                >
                  <div className="srv-model-top">
                    <div className="icon-wrap">
                      <Icon size={22} />
                    </div>
                    <span className="srv-model-num">/{model.index}</span>
                  </div>
                  <h3>{model.title}</h3>
                  <p>{model.summary}</p>
                  <div className="srv-model-fit">{model.bestFor}</div>
                  <ul className="srv-model-bullets">
                    {model.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Check size={16} />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="srv-band-cta"
                    onClick={() => scrollToScoping(model.servicePreset)}
                  >
                    Talk to our team <ArrowRight size={16} />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. CLIENT REVIEWS */}
      <section id="srv-reviews" className="srv-reviews" aria-labelledby="srv-reviews-title">
        <div className="container srv-reviews-shell">
          <div className="srv-lines-header" data-reveal="" style={{ marginBottom: 0 }}>
            <div>
              <p className="eyebrow">Client Reviews</p>
              <h2 id="srv-reviews-title">Rated 5.0 by founders, directors &amp; associations</h2>
            </div>
            <div className="stars" role="img" aria-label="5 out of 5 stars">
              {reviewStars.map((star) => (
                <Star key={star} size={18} fill="currentColor" aria-hidden="true" />
              ))}
            </div>
          </div>

          <article className="srv-review-spotlight" data-reveal="" aria-live="polite">
            <blockquote className="srv-review-quote">“{activeReview.quote}”</blockquote>
            <div className="srv-review-footer">
              <div className="srv-review-author">
                <div className="srv-review-avatar" aria-hidden="true">
                  {getInitials(activeReview.name)}
                </div>
                <div>
                  <strong>{activeReview.name}</strong>
                  <span>{activeReview.role}</span>
                </div>
              </div>

              <div className="srv-review-controls">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous client review"
                  onClick={() =>
                    setReviewIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
                  }
                >
                  <ChevronLeft size={19} />
                </button>
                <span className="srv-review-count">
                  {reviewIndex + 1} / {testimonials.length}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Next client review"
                  onClick={() => setReviewIndex((prev) => (prev + 1) % testimonials.length)}
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 8. INDUSTRIES WE SERVE */}
      <section id="srv-industries" className="srv-industries" aria-labelledby="srv-industries-title">
        <div className="container">
          <div className="section-header" data-reveal="">
            <p className="eyebrow">Sectors</p>
            <h2 id="srv-industries-title">Solutions tailored to how your industry operates</h2>
            <p>
              We adapt UX flows, data architecture, and acquisition funnels around the real buying journey in each sector.
            </p>
          </div>

          <div className="srv-industries-grid">
            {industrySectors.map((sector, idx) => {
              const Icon = sector.icon;
              return (
                <article
                  key={sector.name}
                  className="srv-industry-card"
                  data-reveal=""
                  style={{ '--reveal-delay': `${(idx % 4) * 60}ms` }}
                >
                  <div className="srv-industry-icon">
                    <Icon size={21} />
                  </div>
                  <h3>{sector.name}</h3>
                  <p>{sector.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. GUIDES & INSIGHTS */}
      <section id="srv-insights" className="srv-insights" aria-labelledby="srv-insights-title">
        <div className="container">
          <div className="srv-lines-header" data-reveal="">
            <div>
              <p className="eyebrow">Guides &amp; Insights</p>
              <h2 id="srv-insights-title">Resources for choosing well</h2>
            </div>
            <Link className="srv-strip-more" to="/blog">
              View all insights <ArrowRight size={16} />
            </Link>
          </div>

          <div className="srv-insights-grid">
            {guides.map((guide, idx) => (
              <article
                key={guide.title}
                className="srv-insight-card"
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 80}ms` }}
              >
                <div className="srv-insight-meta">
                  <span>{guide.category}</span>
                  <span>{guide.readTime}</span>
                </div>
                <h3>{guide.title}</h3>
                <p>{guide.excerpt}</p>
                {guide.isAnchor ? (
                  <button
                    type="button"
                    className="text-link"
                    style={{ background: 'none', border: 0, padding: 0, textAlign: 'left' }}
                    onClick={() => scrollToScoping()}
                  >
                    {guide.cta} <ArrowRight size={16} />
                  </button>
                ) : (
                  <Link className="text-link" to={guide.to}>
                    {guide.cta} <ArrowRight size={16} />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. STICKY SPLIT FAQ */}
      <section id="srv-faq" className="srv-faq" aria-labelledby="srv-faq-title">
        <div className="container srv-faq-layout">
          <div className="srv-faq-sidebar" data-reveal="">
            <p className="eyebrow">FAQ</p>
            <h2 id="srv-faq-title">Questions about our services</h2>

            <div className="srv-founder-box">
              <div className="srv-founder-top">
                <div className="srv-founder-avatar" aria-hidden="true">
                  VJ
                </div>
                <div>
                  <strong>Talk to the people who do the work</strong>
                  <p>
                    Speak directly with the engineering and marketing leads who will execute your project. We respond within 12 hours.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => scrollToScoping()}
              >
                Talk to our team <ArrowRight size={17} />
              </button>

              <div className="srv-founder-mail">
                <Mail size={16} />
                <span>
                  Prefer email?{' '}
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </span>
              </div>
            </div>
          </div>

          <div className="srv-faq-items" data-reveal="">
            {serviceFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`srv-faq-item ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="srv-faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`srv-faq-panel-${idx}`}
                    id={`srv-faq-btn-${idx}`}
                    onClick={() =>
                      setOpenFaqIndex((prev) => (prev === idx ? -1 : idx))
                    }
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={19} className="srv-faq-chevron" />
                  </button>
                  <div
                    id={`srv-faq-panel-${idx}`}
                    role="region"
                    aria-labelledby={`srv-faq-btn-${idx}`}
                    className="srv-faq-collapse"
                    aria-hidden={!isOpen}
                  >
                    <div className="srv-faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. PROJECT SCOPING / CONVERSATION STAGE */}
      <section id="srv-contact" className="srv-contact-stage" aria-labelledby="srv-contact-title">
        <div className="container srv-contact-grid">
          <div className="srv-contact-pitch" data-reveal="">
            <p className="eyebrow">Start a conversation</p>
            <h2 id="srv-contact-title">Tell us what you want to build, launch, or grow.</h2>
            <p>
              Share a quick overview of your website, web app, or marketing goals. We reply within 12 hours with clear next steps and deliver a written scope within 48 hours of our call.
            </p>

            <ul className="srv-guarantees">
              <li>
                <CheckCircle2 size={18} />
                <span>First reply within 12 hours</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Written scope &amp; transparent quote within 48 hours</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Direct access to developers, designers &amp; marketers</span>
              </li>
              <li>
                <ShieldCheck size={18} />
                <span>100% ownership of code, content &amp; ad accounts</span>
              </li>
            </ul>

            <div className="srv-trust-badge">
              <div className="icon-wrap">
                <Sparkles size={20} />
              </div>
              <div>
                <strong>{company.name}</strong>
                <span>{company.address} • 5.0 Client Delivery Rating</span>
              </div>
            </div>
          </div>

          <div className="srv-form-card" data-reveal="">
            <form id="gtm-lead-form" className="srv-form-grid" onSubmit={handleScopingSubmit}>
              <label>
                Full Name
                <input
                  type="text"
                  name="name"
                  placeholder="Your full name"
                  required
                />
              </label>

              <label>
                Work Email
                <input
                  type="email"
                  name="email"
                  placeholder="you@company.com"
                  required
                />
              </label>

              <label>
                Phone / WhatsApp
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  required
                />
              </label>

              <label>
                Company (optional)
                <input
                  type="text"
                  name="company"
                  placeholder="Your company or brand"
                />
              </label>

              <label>
                What do you need?
                <select
                  name="service"
                  required
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  {services.map((srv) => (
                    <option key={srv.slug} value={srv.title}>
                      {srv.title}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Estimated Budget (optional)
                <select
                  name="budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                >
                  <option value="">Select a range</option>
                  <option value="Under ₹25,000">Under ₹25,000</option>
                  <option value="₹25,000 – ₹75,000">₹25,000 – ₹75,000</option>
                  <option value="₹75,000 – ₹2,00,000">₹75,000 – ₹2,00,000</option>
                  <option value="₹2,00,000+ / Monthly Retainer">₹2,00,000+ / Monthly Retainer</option>
                </select>
              </label>

              <label className="srv-form-full">
                How did you find us? (optional)
                <select
                  name="source"
                  value={sourceChannel}
                  onChange={(e) => setSourceChannel(e.target.value)}
                >
                  <option value="">Select an option</option>
                  <option value="Google Search">Google Search</option>
                  <option value="Social Media">LinkedIn / Instagram / Facebook</option>
                  <option value="Client Referral">Client Referral</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label className="srv-form-full">
                Tell us about the project
                <textarea
                  name="message"
                  rows="4"
                  placeholder="Share your goals, target launch window, or current website/campaign links."
                  required
                />
              </label>

              <button
                type="submit"
                className="btn btn-primary srv-form-full"
                disabled={formLoading}
              >
                {formLoading ? 'Sending your brief...' : 'Talk to our team'}
                {!formLoading && <ArrowRight size={17} />}
              </button>

              {formStatus.message && (
                <div className={`srv-form-status srv-form-full ${formStatus.type}`}>
                  {formStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
