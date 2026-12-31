import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import SEO from '../components/SEO.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import CTA from '../components/CTA.jsx';
import { blogPosts } from '../assets/blogData.js';
import '../styles/blog.css';

const baseUrl = import.meta.env.BASE_URL;

const toWebpPath = (src) =>
  src && !src.startsWith('http') ? src.replace(/\.(png|jpe?g)$/i, '-640.webp') : '';

const getPostTimestamp = (post) => {
  const parsed = Date.parse(post.isoDate || post.date || '');
  return Number.isNaN(parsed) ? 0 : parsed;
};

export default function Blog() {
  const sortedPosts = useMemo(
    () =>
      blogPosts
        .map((post, index) => ({ post, index }))
        .sort((a, b) => {
          const timeDiff = getPostTimestamp(b.post) - getPostTimestamp(a.post);
          return timeDiff !== 0 ? timeDiff : b.index - a.index;
        })
        .map(({ post }) => post),
    []
  );
  return (
    <>
      <SEO
        title="Blog & Insights"
        description="Stay updated with the latest digital trends, technical insights, custom WordPress engineering tips, and business growth strategies from VJ Enterprises Digital Solutions."
        path="/blog"
      />
      
      <section className="page-hero">
        <div className="container narrow">
          <p className="eyebrow">Our Blog</p>
          <h1>Insights, guides, and engineering standards for digital growth.</h1>
          <p>
            We share practical insights on web engineering, SEO, paid advertising, custom WordPress configurations, and modern tracking frameworks.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Latest Posts"
            title="Read our latest industry analysis and technical guides"
            description="Deep dives into SEO, digital marketing strategy, architecture, custom integrations, and business growth heading into 2027."
          />

          <div className="blog-grid">
            {sortedPosts.map((post) => {
              const imageSrc = post.image.startsWith('http') ? post.image : `${baseUrl}${post.image.replace(/^\//, '')}`;
              const webpSrc = toWebpPath(imageSrc);
              return (
                <article key={post.slug} className="blog-card">
                  <div className="blog-card-image-wrap">
                    <picture>
                      {webpSrc && <source type="image/webp" srcSet={webpSrc} />}
                      <img
                        className="blog-card-image"
                        src={imageSrc}
                        alt={post.imageAlt || post.title}
                        title={post.imageTitle || post.title}
                        width="640"
                        height="360"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  </div>
                  <div className="blog-card-content">
                    <div className="blog-card-meta">
                      <span className="blog-card-category">{post.category}</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="blog-card-title">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="blog-card-excerpt">{post.excerpt}</p>
                    <div className="blog-card-footer">
                      <time className="blog-card-date" dateTime={post.isoDate || post.date}>
                        <Calendar size={14} aria-hidden="true" /> {post.date}
                      </time>
                      <Link className="blog-card-link" to={`/blog/${post.slug}`}>
                        Read More <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
