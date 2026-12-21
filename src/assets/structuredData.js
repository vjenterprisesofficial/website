import { company, services, socialLinks } from './siteData.js';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: company.name,
  url: `${company.domain}/`,
  logo: `${company.domain}/vj-enterprises-logo.png`,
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
