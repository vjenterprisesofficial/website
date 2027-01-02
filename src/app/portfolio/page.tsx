import type { Metadata } from 'next';
import PortfolioView from '@/views/Portfolio.jsx';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata, getBreadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Portfolio',
  description:
    'View portfolio examples across website development, web applications, SEO, digital marketing, branding, and video editing.',
  path: '/portfolio',
});

export default function PortfolioPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
        ])}
      />
      <PortfolioView />
    </>
  );
}
