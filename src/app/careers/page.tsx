import type { Metadata } from 'next';
import CareerView from '@/views/Career.jsx';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata, getBreadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Careers',
  description: 'Join VJ Enterprises and build innovative digital solutions.',
  path: '/careers',
});

export default function CareersPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Careers', path: '/careers' },
        ])}
      />
      <CareerView />
    </>
  );
}
