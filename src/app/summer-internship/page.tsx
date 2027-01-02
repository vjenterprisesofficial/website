import type { Metadata } from 'next';
import SummerInternshipView from '@/views/SummerInternship.jsx';
import JsonLd from '@/components/JsonLd';
import { buildPageMetadata, getBreadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Summer Training & Internship Program 2026',
  description:
    'Kickstart your career this summer with VJ Enterprises. Choose from 6 specialized domains. Hands-on projects, certification, LOR, and expert mentorship.',
  path: '/summer-internship',
});

export default function SummerInternshipPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Summer Internship', path: '/summer-internship' },
        ])}
      />
      <SummerInternshipView />
    </>
  );
}
