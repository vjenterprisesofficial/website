import type { Metadata } from 'next';
import { company, socialLinks } from '@/assets/siteData';

export const SITE_DOMAIN = company.domain;
export const SITE_NAME = company.name;
export const DEFAULT_OG_IMAGE = '/vj-enterprises-logo.png';

export function normalizeCanonicalPath(path: string): string {
  if (!path || path === '/') return '/';
  const cleaned = path.startsWith('/') ? path : `/${path}`;
  return `${cleaned.replace(/\/+$/, '')}/`;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${SITE_DOMAIN}${normalizeCanonicalPath(path)}`;
}

export function absoluteAssetUrl(assetPath: string): string {
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${SITE_DOMAIN}${normalized}`;
}

export interface BuildMetadataOptions {
  title: string;
  exactTitle?: boolean;
  description: string;
  path?: string;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  keywords?: string[];
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  exactTitle = false,
  description,
  path = '/',
  canonical,
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  type = 'website',
  keywords,
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const fullTitle =
    exactTitle || title.includes(company.shortName)
      ? title
      : `${title} | ${company.name}`;
  const canonicalUrl = canonical || absoluteUrl(path);
  const imageUrl = absoluteAssetUrl(image);

  return {
    title: fullTitle,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-IN': canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_IN',
      type,
      title: fullTitle,
      description,
      url: canonicalUrl,
      images: [
        {
          url: imageUrl,
          ...(imageAlt ? { alt: imageAlt } : {}),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [
        imageAlt ? { url: imageUrl, alt: imageAlt } : imageUrl,
      ],
    },
  };
}

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: company.name,
    description:
      'VJ Enterprises Digital Solutions offers digital marketing services, SEO, social media marketing, website development, WordPress development, and branding solutions for growing businesses.',
    url: `${SITE_DOMAIN}/`,
    logo: `${SITE_DOMAIN}/vj-enterprises-logo.png`,
    image: `${SITE_DOMAIN}/vj-enterprises-logo.png`,
    email: company.email,
    telephone: company.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kanpur',
      addressRegion: 'Uttar Pradesh',
      addressCountry: 'India',
    },
    sameAs: socialLinks
      .map((item) => item.href)
      .filter((href) => href !== 'https://www.youtube.com/'),
    areaServed: ['India', 'Global'],
  };
}

export function getBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
