import type { Metadata } from 'next';
import WebsiteDevelopmentView from '@/views/WebsiteDevelopment.jsx';
import JsonLd from '@/components/JsonLd';
import {
  WEB_DEV_CANONICAL_URL,
  WEB_DEV_SEO,
  buildWebDevSchemas,
} from '@/assets/websiteDevelopmentData.js';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: WEB_DEV_SEO.title,
  exactTitle: true,
  description: WEB_DEV_SEO.description,
  path: '/services/website-development',
  canonical: WEB_DEV_CANONICAL_URL,
  image: WEB_DEV_SEO.image,
  imageAlt: WEB_DEV_SEO.imageAlt,
  keywords: WEB_DEV_SEO.keywords,
});

export default function WebsiteDevelopmentPage() {
  return (
    <>
      <JsonLd data={buildWebDevSchemas()} />
      <WebsiteDevelopmentView />
    </>
  );
}
