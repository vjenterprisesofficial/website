import type { MetadataRoute } from 'next';
import { blogPosts } from '@/assets/blogData';
import { SITE_DOMAIN } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_DOMAIN}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_DOMAIN}/about/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_DOMAIN}/services/`, changeFrequency: 'monthly', priority: 0.9 },
    {
      url: `${SITE_DOMAIN}/services/website-development/`,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    { url: `${SITE_DOMAIN}/portfolio/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_DOMAIN}/careers/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_DOMAIN}/contact/`, changeFrequency: 'monthly', priority: 0.8 },
    {
      url: `${SITE_DOMAIN}/privacy-policy/`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_DOMAIN}/terms-and-conditions/`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_DOMAIN}/summer-internship/`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    { url: `${SITE_DOMAIN}/blog/`, changeFrequency: 'weekly', priority: 0.8 },
    {
      url: `${SITE_DOMAIN}/tools/whois-lookup/`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_DOMAIN}/tools/free-seo-analyzer/`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => {
    const rawDate = post.isoDate || '';
    const lastModified = rawDate && !Number.isNaN(Date.parse(rawDate))
      ? rawDate.split('T')[0]
      : undefined;
    return {
      url: `${SITE_DOMAIN}/blog/${post.slug}/`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: 'monthly',
      priority: 0.8,
    };
  });

  return [...staticEntries, ...blogEntries];
}
