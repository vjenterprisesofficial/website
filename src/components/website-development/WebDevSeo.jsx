import { useEffect } from 'react';
import {
  SITE_DOMAIN,
  SITE_NAME,
  WEB_DEV_CANONICAL_URL,
  WEB_DEV_SEO,
  buildWebDevSchemas,
} from '../../assets/websiteDevelopmentData.js';

const upsertMeta = (selector, identityAttrs, values) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(identityAttrs).forEach(([key, value]) => el.setAttribute(key, value));
    document.head.appendChild(el);
  }
  Object.entries(values).forEach(([key, value]) => el.setAttribute(key, value));
};

/**
 * Page-scoped SEO head manager for /services/website-development.
 * Sets title, meta description, keywords, canonical URL, Open Graph,
 * Twitter Card metadata, and JSON-LD structured data cleanly without
 * modifying the existing shared SEO.jsx component.
 */
export default function WebDevSeo() {
  useEffect(() => {
    const imageUrl = WEB_DEV_SEO.image.startsWith('http')
      ? WEB_DEV_SEO.image
      : `${SITE_DOMAIN}${WEB_DEV_SEO.image}`;

    document.title = WEB_DEV_SEO.title;

    upsertMeta('meta[name="description"]', { name: 'description' }, { content: WEB_DEV_SEO.description });
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      { content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }
    );
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, { content: WEB_DEV_SEO.keywords.join(', ') });

    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, { content: SITE_NAME });
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, { content: 'en_IN' });
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, { content: 'website' });
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, { content: WEB_DEV_SEO.title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, { content: WEB_DEV_SEO.description });
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, { content: WEB_DEV_CANONICAL_URL });
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, { content: imageUrl });
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, { content: WEB_DEV_SEO.imageAlt });

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, { content: 'summary_large_image' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, { content: WEB_DEV_SEO.title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, { content: WEB_DEV_SEO.description });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, { content: imageUrl });
    upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, { content: WEB_DEV_SEO.imageAlt });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', WEB_DEV_CANONICAL_URL);

    const existingSchema = document.head.querySelector('script[data-schema="page"]');
    if (existingSchema) existingSchema.remove();

    const schemaScript = document.createElement('script');
    schemaScript.type = 'application/ld+json';
    schemaScript.dataset.schema = 'page';
    schemaScript.text = JSON.stringify(buildWebDevSchemas());
    document.head.appendChild(schemaScript);

    return () => {
      const currentSchema = document.head.querySelector('script[data-schema="page"]');
      if (currentSchema === schemaScript) {
        schemaScript.remove();
      }
    };
  }, []);

  return null;
}
