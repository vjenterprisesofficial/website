import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Clock } from 'lucide-react';
import SEO from '../components/SEO.jsx';
import CTA from '../components/CTA.jsx';
import NotFound from './NotFound.jsx';
import { blogPosts } from '../assets/blogData.js';
import { company } from '../assets/siteData.js';
import '../styles/blog.css';

const baseUrl = import.meta.env.BASE_URL;

export default function BlogPost() {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return <NotFound />;
  }

  const imageSrc = post.image.startsWith('http') ? post.image : `${baseUrl}${post.image.replace(/^\//, '')}`;
  const canonicalUrl = `${company.domain}/blog/${post.slug}/`;
  const fullImageUrl = post.image.startsWith('http') ? post.image : `${company.domain}${post.image}`;
  const publishIso = post.isoDate || '2026-07-08T10:00:00+05:30';

  // Structured Data Schema for Search Engines (JSON-LD)
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.metaDescription,
    "image": [fullImageUrl],
    "datePublished": publishIso,
    "dateModified": publishIso,
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": company.name,
      "logo": {
        "@type": "ImageObject",
        "url": `${company.domain}/vj-enterprises-logo.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${company.domain}/` },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${company.domain}/blog/` },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": canonicalUrl }
    ]
  };

  const schema = post.faqs?.length
    ? [
        blogSchema,
        breadcrumbSchema,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": post.faqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.answer
            }
          }))
        }
      ]
    : [blogSchema, breadcrumbSchema];

  // Helper function to render inline markdown links ([label](url)) safely
  const renderRichText = (text) => {
    const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = linkPattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      const [, label, href] = match;
      if (href.startsWith('/')) {
        parts.push(
          <Link key={`${match.index}-${href}`} to={href}>
            {label}
          </Link>
        );
      } else {
        parts.push(
          <a
            key={`${match.index}-${href}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        );
      }
      lastIndex = linkPattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  // Helper function to format list items (bold text before colon)
  const formatItemText = (text) => {
    if (text.includes(': ')) {
      const parts = text.split(': ');
      const title = parts[0];
      const desc = parts.slice(1).join(': ');
      return (
        <>
          <strong>{title}:</strong> {renderRichText(desc)}
        </>
      );
    }
    return renderRichText(text);
  };

  return (
    <>
      <SEO
        title={post.seoTitle || post.title}
        description={post.metaDescription}
        path={`/blog/${post.slug}`}
        image={post.image}
        schema={schema}
      />

      <article className="blog-post-container container">
        <Link className="back-to-blog-btn" to="/blog">
          <ArrowLeft size={16} /> Back to Blog
        </Link>

        <header className="blog-post-header">
          <div className="blog-post-meta">
            <span className="blog-post-category">{post.category}</span>
            <span><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {post.date}</span>
            <span><Clock size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {post.readTime}</span>
            <span><User size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> By {post.author}</span>
          </div>
          <h1>{post.title}</h1>
        </header>

        <div className="narrow">
          <img
            className="blog-post-hero-image"
            src={imageSrc}
            alt={post.imageAlt || post.title}
            title={post.imageTitle || post.title}
          />

          <div className="blog-post-content">
            {post.content.map((block, index) => {
              switch (block.type) {
                case 'paragraph':
                  return <p key={index}>{renderRichText(block.text)}</p>;
                case 'heading':
                  if (block.level === 3) {
                    return <h3 key={index}>{block.text}</h3>;
                  }
                  return <h2 key={index}>{block.text}</h2>;
                case 'quote':
                  return <blockquote key={index}>{block.text}</blockquote>;
                case 'list':
                  if (block.style === 'ordered') {
                    return (
                      <ol key={index}>
                        {block.items.map((item, i) => (
                          <li key={i}>{formatItemText(item)}</li>
                        ))}
                      </ol>
                    );
                  }
                  return (
                    <ul key={index}>
                      {block.items.map((item, i) => (
                        <li key={i}>{formatItemText(item)}</li>
                      ))}
                    </ul>
                  );
                case 'table':
                  return (
                    <div key={index} className="blog-table-wrap">
                      <table className="blog-table">
                        {block.headers?.length > 0 && (
                          <thead>
                            <tr>
                              {block.headers.map((header) => (
                                <th key={header}>{header}</th>
                              ))}
                            </tr>
                          </thead>
                        )}
                        <tbody>
                          {block.rows?.map((row, rowIdx) => (
                            <tr key={rowIdx}>
                              {row.map((cell, cellIdx) => (
                                <td key={cellIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                case 'related':
                  return (
                    <div key={index} className="blog-related-callout">
                      <span>{block.label || 'Related Guide:'}</span>{' '}
                      <Link to={block.to}>{block.linkText}</Link>
                    </div>
                  );
                case 'cta':
                  return (
                    <div key={index} className="blog-inline-cta">
                      <h3>{block.title}</h3>
                      <p>{block.text}</p>
                      <div className="blog-inline-cta-actions">
                        {block.links?.map((link) => (
                          <Link
                            key={link.to}
                            to={link.to}
                            className={`btn ${link.variant === 'primary' ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                case 'sources':
                  return (
                    <section key={index} className="blog-sources" aria-label={block.title || 'Supporting Sources'}>
                      <h2>{block.title || 'Supporting Sources'}</h2>
                      <ul>
                        {block.items?.map((item) => (
                          <li key={item.href}>
                            <a href={item.href} target="_blank" rel="noopener noreferrer">
                              {item.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                default:
                  return null;
              }
            })}

            {post.faqs?.length > 0 && (
              <section className="blog-faq" aria-label="Frequently Asked Questions">
                <h2>Frequently Asked Questions</h2>
                <div className="blog-faq-list">
                  {post.faqs.map((faq) => (
                    <details key={faq.question} className="blog-faq-item">
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <footer className="blog-post-footer">
            <h3>Target & Secondary Keywords</h3>
            <div className="blog-tags">
              {post.keywords.map((kw, idx) => (
                <span key={idx} className="blog-tag">
                  #{kw.replace(/\s+/g, '')}
                </span>
              ))}
            </div>
          </footer>
        </div>
      </article>

      <CTA />
    </>
  );
}
