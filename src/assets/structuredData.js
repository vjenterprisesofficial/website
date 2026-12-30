import { company, faqs, services, socialLinks } from './siteData.js';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: company.name,
  description:
    'VJ Enterprises Digital Solutions offers digital marketing services, SEO, social media marketing, website development, WordPress development, and branding solutions for growing businesses.',
  url: `${company.domain}/`,
  logo: `${company.domain}/vj-enterprises-logo.png`,
  image: `${company.domain}/vj-enterprises-logo.png`,
  email: company.email,
  telephone: company.phone,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kanpur',
    addressRegion: 'Uttar Pradesh',
    addressCountry: 'India'
  },
  sameAs: socialLinks
    .map((item) => item.href)
    .filter((href) => href !== 'https://www.youtube.com/'),
  areaServed: ['India', 'Global'],
  serviceType: services.map((service) => service.title)
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: company.name,
  url: `${company.domain}/`
};

export const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer
    }
  }))
};
