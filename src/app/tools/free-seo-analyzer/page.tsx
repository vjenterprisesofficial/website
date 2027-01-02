import type { Metadata } from 'next';
import SEOAnalyzerView from '@/views/SEOAnalyzer';
import JsonLd from '@/components/JsonLd';
import {
  SEO_ANALYZER_CANONICAL_URL,
  SEO_ANALYZER_META,
  buildSeoAnalyzerSchemas,
} from '@/assets/seoAnalyzerData.js';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: SEO_ANALYZER_META.title,
  exactTitle: true,
  description: SEO_ANALYZER_META.description,
  path: '/tools/free-seo-analyzer',
  canonical: SEO_ANALYZER_CANONICAL_URL,
  image: SEO_ANALYZER_META.image,
  imageAlt: SEO_ANALYZER_META.imageAlt,
  keywords: SEO_ANALYZER_META.keywords,
});

export default function FreeSeoAnalyzerPage() {
  return (
    <>
      <JsonLd data={buildSeoAnalyzerSchemas()} />
      <SEOAnalyzerView />
    </>
  );
}
