import type { Metadata } from 'next';
import ServicesView from '@/views/Services.jsx';
import JsonLd from '@/components/JsonLd';
import { company, services } from '@/assets/siteData.js';
import { serviceFaqs } from '@/assets/servicesPageData.js';
import { buildPageMetadata, getBreadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Services',
  description:
    'Full-service website development, web apps, technical SEO, Google & Meta Ads, social media, video editing, and branding from VJ Enterprises Digital Solutions.',
  path: '/services',
  keywords: [
    'website development',
    'web application development',
    'SEO services',
    'digital marketing agency',
    'Google Ads management',
    'Meta Ads agency',
    'social media marketing',
    'video editing',
    'branding and UI UX design',
    'technical consulting',
  ],
});

const servicesSchema = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'VJ Enterprises Digital Solutions Services',
    itemListElement: services.map((service, index) => ({
      '@type': 'Service',
      position: index + 1,
      name: service.title,
      description: service.description,
      provider: {
        '@type': 'Organization',
        name: company.name,
        url: company.domain,
      },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: serviceFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  },
  getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
  ]),
];

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesSchema} />
      <ServicesView />
    </>
  );
}
