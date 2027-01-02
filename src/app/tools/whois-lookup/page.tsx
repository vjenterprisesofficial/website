import type { Metadata } from 'next';
import WhoisLookupView from '@/views/WhoisLookup.jsx';
import JsonLd from '@/components/JsonLd';
import {
  WHOIS_CANONICAL_URL,
  WHOIS_SEO,
  buildWhoisSchemas,
} from '@/assets/whoisSeoData.js';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: WHOIS_SEO.title,
  exactTitle: true,
  description: WHOIS_SEO.description,
  path: '/tools/whois-lookup',
  canonical: WHOIS_CANONICAL_URL,
  image: WHOIS_SEO.image,
  imageAlt: WHOIS_SEO.imageAlt,
  keywords: WHOIS_SEO.keywords,
});

export default function WhoisLookupPage() {
  return (
    <>
      <JsonLd data={buildWhoisSchemas()} />
      <WhoisLookupView />
    </>
  );
}
