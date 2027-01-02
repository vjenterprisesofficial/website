import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import SectionHeader from '@/components/SectionHeader.jsx';
import ServiceCard from '@/components/ServiceCard.jsx';
import PortfolioCard from '@/components/PortfolioCard.jsx';
import ContactForm from '@/components/ContactForm.jsx';
import CTA from '@/components/CTA.jsx';
import FAQ from '@/components/FAQ.jsx';
import TestimonialCarousel from '@/components/TestimonialCarousel.jsx';
import Newsletter from '@/components/Newsletter.jsx';
import {
  homeFaqSchema,
  organizationSchema,
  websiteSchema,
} from '@/assets/structuredData.js';
import {
  company,
  homeHeroPillars,
  homeServices,
  homeWhyChooseUs,
  portfolio,
  processSteps,
  serviceHighlights,
} from '@/assets/siteData.js';
import { blogPosts } from '@/assets/blogData.js';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Digital Marketing Services | VJ Enterprises',
  exactTitle: true,
  description:
    'Grow your business with digital marketing services from VJ Enterprises Digital Solutions. Explore SEO, social media marketing, website development and more.',
  path: '/',
  keywords: [
    'digital marketing services',
    'digital marketing agency',
    'digital marketing company',
    'SEO services',
    'social media marketing services',
    'website development services',
    'online marketing services',
    'VJ Enterprises Digital Solutions',
  ],
});

const resolveAsset = (path: string) =>
  path.startsWith('http') ? path : `/${path.replace(/^\//, '')}`;

const toWebpPath = (src: string) =>
  src && !src.startsWith('http') ? src.replace(/\.(png|jpe?g)$/i, '-640.webp') : '';

const getPostTimestamp = (post: { isoDate?: string; date?: string }) => {
  const parsed = Date.parse(post.isoDate || post.date || '');
  return Number.isNaN(parsed) ? 0 : parsed;
};

export default function HomePage() {
  const recentArticles = [...blogPosts]
    .map((post, index) => ({ post, index }))
    .sort((a, b) => {
      const diff = getPostTimestamp(b.post) - getPostTimestamp(a.post);
      return diff !== 0 ? diff : b.index - a.index;
    })
    .slice(0, 3)
    .map(({ post }) => post);

  return (
    <>
      <JsonLd data={[organizationSchema, websiteSchema, homeFaqSchema]} />

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Digital Marketing Agency &amp; Web Development</p>
            <h1>Digital Marketing Services to Grow Your Business</h1>
            <p>
              Build a stronger online presence with digital marketing services designed around your business goals. VJ Enterprises Digital Solutions helps businesses improve visibility through SEO, social media marketing, website development, and practical digital strategies.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/contact">
                Get a Free Consultation <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary" href="/services">
                Explore Our Services
              </Link>
            </div>
            <ul className="stats-row" aria-label="Core service areas">
              {homeHeroPillars.map((pillar) => (
                <li key={pillar.title}>
                  <strong>{pillar.title}</strong>
                  <span>{pillar.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="hero-visual" aria-label="How VJ Enterprises Digital Solutions delivers projects">
            <div className="hero-visual-head">
              <span className="eyebrow">Our Delivery Process</span>
              <span className="hero-location">{company.address}</span>
            </div>
            <div className="orbital-panel">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="orbit-item">
                    <div className="orbit-icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <div>
                      <strong>
                        {String(index + 1).padStart(2, '0')}. {step.title}
                      </strong>
                      <p>{step.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hero-visual-foot">
              <Link className="text-link" href="/services">
                Compare service capabilities <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Company Introduction & Internal Links */}
      <section className="section intro-section">
        <div className="container two-column">
          <div>
            <p className="eyebrow">Who We Are</p>
            <h2>A digital marketing company focused on websites, search visibility, and practical growth.</h2>
            <p className="intro-links-copy">
              Learn more <Link className="inline-link" href="/about">about our team and approach</Link>, explore our full suite of{' '}
              <Link className="inline-link" href="/services">SEO, social media, and website development services</Link>, read our{' '}
              <Link className="inline-link" href="/blog/why-business-needs-digital-presence-2027">
                guide to building a digital presence in 2027
              </Link>
              , our{' '}
              <Link className="inline-link" href="/blog/choosing-the-right-wordpress-development-agency">
                WordPress development guide
              </Link>
              , or review our <Link className="inline-link" href="/portfolio">completed client portfolio</Link>.
            </p>
          </div>
          <div className="rich-text">
            <p>
              We help businesses replace scattered vendor work with one connected online marketing system: a fast, responsive website, clear messaging, search-ready architecture, and tracked acquisition channels.
            </p>
            <div className="mini-grid">
              {serviceHighlights.map((item) => (
                <article key={item.title}>
                  <CheckCircle2 size={19} aria-hidden="true" />
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="section alt" aria-labelledby="home-services-title">
        <div className="container">
          <SectionHeader
            id="home-services-title"
            eyebrow="Services"
            title="Professional Digital Solutions for Businesses"
            description="Search engine optimization, social media marketing, website development, digital marketing strategy, WordPress builds, and branding tailored around your goals."
            align="center"
          />
          <div className="card-grid services-preview">
            {homeServices.map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>
          <div className="section-footer-cta">
            <Link className="btn btn-secondary" href="/services">
              Explore All Digital Services <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section" aria-labelledby="home-why-title">
        <div className="container">
          <SectionHeader
            id="home-why-title"
            eyebrow="Why Choose Us"
            title="Why Choose VJ Enterprises Digital Solutions?"
            description="Practical strategy, custom execution, and dependable collaboration built around how growing businesses operate."
            align="center"
          />
          <div className="feature-grid why-grid">
            {homeWhyChooseUs.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="feature-card">
                  <div className="icon-wrap" aria-hidden="true">
                    <Icon size={23} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              );
            })}
          </div>
          <div className="section-footer-cta">
            <Link className="text-link" href="/about">
              Learn more about our values and team <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Verified Client Testimonials */}
      <section className="section alt" aria-labelledby="home-testimonials-title">
        <div className="container">
          <SectionHeader
            id="home-testimonials-title"
            eyebrow="Client Feedback"
            title="What clients say about working with our team"
            align="center"
          />
          <TestimonialCarousel />
        </div>
      </section>

      {/* Portfolio Preview */}
      <section className="section" aria-labelledby="home-portfolio-title">
        <div className="container">
          <SectionHeader
            id="home-portfolio-title"
            eyebrow="Portfolio"
            title="Selected websites and online marketing work"
            description="Websites, custom portals, and lead generation campaigns delivered for associations and businesses."
            align="center"
          />
          <div className="portfolio-grid">
            {portfolio.slice(0, 3).map((project) => (
              <PortfolioCard key={project.title} project={project} />
            ))}
          </div>
          <div className="section-footer-cta">
            <Link className="btn btn-secondary" href="/portfolio">
              View All Portfolio Projects <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Blog Articles */}
      <section className="section alt" aria-labelledby="home-blog-title">
        <div className="container">
          <SectionHeader
            id="home-blog-title"
            eyebrow="Latest Articles"
            title="Practical insights on websites, SEO, and digital growth"
            description="Guides written for entrepreneurs, startups, and growing businesses preparing for 2027."
            align="center"
          />
          <div className="home-blog-grid">
            {recentArticles.map((post) => {
              const imgSrc = resolveAsset(post.image);
              const webpSrc = toWebpPath(imgSrc);
              return (
                <article key={post.slug} className="home-blog-card">
                  <div className="home-blog-thumb">
                    <picture>
                      {webpSrc && <source type="image/webp" srcSet={webpSrc} />}
                      <img
                        src={imgSrc}
                        alt={post.imageAlt || post.title}
                        title={post.imageTitle || post.title}
                        width="640"
                        height="360"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  </div>
                  <div className="home-blog-body">
                    <div className="home-blog-meta">
                      <span className="tag">{post.category}</span>
                      <time dateTime={post.isoDate || post.date}>{post.date}</time>
                    </div>
                    <h3>
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p>{post.excerpt}</p>
                    <Link className="text-link" href={`/blog/${post.slug}`}>
                      Read More
                      <span className="sr-only"> about {post.title}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="section-footer-cta">
            <Link className="btn btn-secondary" href="/blog">
              View All Articles <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Conversion CTA */}
      <CTA />

      {/* Contact Form Preview */}
      <section className="section contact-preview" aria-labelledby="home-contact-title">
        <div className="container two-column">
          <div>
            <p className="eyebrow">Start a Project</p>
            <h2 id="home-contact-title">Tell us what you want to build, improve, or promote.</h2>
            <p>
              Share your SEO, social media marketing, website development, or WordPress requirements and our team will follow up with practical next steps—or visit our{' '}
              <Link className="inline-link" href="/contact">full contact page</Link>.
            </p>
          </div>
          <ContactForm compact />
        </div>
      </section>

      <FAQ />
      <div className="container">
        <Newsletter />
      </div>
    </>
  );
}
