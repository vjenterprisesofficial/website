/**
 * Single source of truth for Website Development Services page SEO metadata,
 * structured data, copy, and verified VJ Enterprises Digital Solutions data.
 * Shared by both React (WebsiteDevelopment.jsx) and static pre-rendering
 * (scripts/generate-seo.js) to prevent drift.
 */

export const SITE_DOMAIN = 'https://vjenterprisesdigitalsolutions.com';
export const SITE_NAME = 'VJ Enterprises Digital Solutions';
export const WEB_DEV_PATH = '/services/website-development/';
export const WEB_DEV_ROUTE = '/services/website-development';
export const WEB_DEV_CANONICAL_URL = `${SITE_DOMAIN}${WEB_DEV_PATH}`;

export const WEB_DEV_SEO = {
  title: 'Website Development Services | VJ Enterprises',
  description:
    'Professional website development services by VJ Enterprises Digital Solutions. Build responsive business websites, e-commerce stores, and custom web solutions.',
  keywords: [
    'Website Development Services',
    'Professional Website Development Services',
    'Custom Website Development',
    'Website Development Company',
    'Business Website Development',
    'Responsive Website Development',
    'Website Development Services in India',
    'Small Business Website Development',
    'E-commerce Website Development',
  ],
  image: '/portfolio/saas-landing.png',
  imageAlt:
    'Professional Website Development Services by VJ Enterprises Digital Solutions',
};

export const WEB_DEV_TRUST_PILLARS = [
  {
    id: 'direct-team',
    title: 'Direct Team Collaboration',
    description:
      'Work directly with the developers and designers building your website—from discovery through deployment.',
  },
  {
    id: 'responsive-first',
    title: 'Responsive by Default',
    description:
      'Every layout is structured and tested for desktop, tablet, and mobile screens before launch.',
  },
  {
    id: 'seo-structure',
    title: 'SEO-Friendly Architecture',
    description:
      'Clean semantic HTML, logical heading hierarchy, metadata support, and crawlable page structure built in.',
  },
  {
    id: 'full-ownership',
    title: 'Full Digital Ownership',
    description:
      'Your domain, hosting, source code, and content remain completely under your business ownership.',
  },
];

export const WEB_DEV_SERVICES = [
  {
    id: 'business-websites',
    title: 'Business Website Development',
    iconName: 'Building2',
    description:
      'Professional websites designed to showcase your business, services, and brand identity with clear navigation and strong enquiry paths.',
    highlights: ['Brand-aligned layouts', 'Service & enquiry pages', 'Clear conversion CTAs'],
    ctaLabel: 'Plan a business website',
    serviceValue: 'Website Development',
  },
  {
    id: 'custom-websites',
    title: 'Custom Website Development',
    iconName: 'Code2',
    description:
      'Tailored websites and web portals built around unique business requirements, workflows, and user experiences.',
    highlights: ['Tailored functionality', 'Scalable component architecture', 'API & form integrations'],
    ctaLabel: 'Discuss a custom build',
    serviceValue: 'Web Application Development',
  },
  {
    id: 'ecommerce-websites',
    title: 'E-commerce Website Development',
    iconName: 'ShoppingBag',
    description:
      'Online stores built with WooCommerce and custom frontends featuring intuitive product browsing and smooth shopping experiences.',
    highlights: ['Product catalog setup', 'Mobile-friendly checkout UX', 'Category & search structure'],
    ctaLabel: 'Build an online store',
    serviceValue: 'Website Development',
  },
  {
    id: 'website-redesign',
    title: 'Website Redesign Services',
    iconName: 'RefreshCw',
    description:
      'Modernize outdated websites with improved layouts, stronger visual hierarchy, cleaner code, and better usability across devices.',
    highlights: ['UX & structure refresh', 'Mobile usability upgrades', 'SEO-conscious migration'],
    ctaLabel: 'Redesign my website',
    serviceValue: 'Website Development',
  },
  {
    id: 'responsive-websites',
    title: 'Responsive Website Development',
    iconName: 'Smartphone',
    description:
      'Websites optimized for desktop, tablet, and mobile experiences so visitors can explore and contact you effortlessly on any screen.',
    highlights: ['Fluid grid layouts', 'Touch-friendly controls', 'Cross-device testing'],
    ctaLabel: 'Make it responsive',
    serviceValue: 'Website Development',
  },
  {
    id: 'website-maintenance',
    title: 'Website Maintenance',
    iconName: 'Wrench',
    description:
      'Technical updates, layout improvements, content updates, and ongoing website support to keep your site reliable after launch.',
    highlights: ['Updates & bug fixes', 'Performance checks', 'Ongoing technical support'],
    ctaLabel: 'Ask about support',
    serviceValue: 'Technical Consulting',
  },
];

export const WEB_DEV_BENEFITS = [
  {
    id: 'business-focused',
    title: 'Business-Focused Development',
    description:
      'Every section, page template, and call to action is planned around your business goals and customer decision flow.',
  },
  {
    id: 'responsive-exp',
    title: 'Responsive Website Experiences',
    description:
      'Consistent usability across desktops, laptops, tablets, and smartphones so your audience gets a smooth experience everywhere.',
  },
  {
    id: 'clean-code',
    title: 'Clean and Maintainable Code',
    description:
      'Organized component architecture and standards-based markup make future edits, integrations, and updates straightforward.',
  },
  {
    id: 'seo-friendly',
    title: 'SEO-Friendly Website Structure',
    description:
      'Semantic HTML, accessible headings, clean URLs, and unique page metadata create a solid foundation for search visibility.',
  },
  {
    id: 'user-centered',
    title: 'User-Centered Design',
    description:
      'Clear typography, thoughtful spacing, and intuitive navigation help visitors understand your offering without clutter.',
  },
  {
    id: 'scalable-approach',
    title: 'Scalable Development Approach',
    description:
      'Modular builds let you start with the pages you need today and add new features, services, or landing pages as you grow.',
  },
];

export const WEB_DEV_TECH_GROUPS = [
  {
    category: 'Frontend Development',
    description: 'Modern interfaces built for speed, responsiveness, and maintainability.',
    items: [
      { name: 'React', role: 'UI Library', logo: '/tech/react.svg' },
      { name: 'Next.js', role: 'React Framework', logo: '/tech/nextjs.svg' },
      { name: 'Angular', role: 'Frontend Framework', logo: '/tech/angular.svg' },
      { name: 'JavaScript', role: 'Interactivity', logo: '/tech/javascript.svg' },
      { name: 'Vite', role: 'Build Tool', logo: '/tech/vite.svg' },
      { name: 'HTML5', role: 'Semantic Markup', logo: '/tech/html5.svg' },
      { name: 'CSS3', role: 'Responsive Styling', logo: '/tech/css3.svg' },
    ],
  },
  {
    category: 'CMS & E-commerce',
    description: 'Flexible publishing and online storefront platforms for growing teams.',
    items: [
      { name: 'WordPress', role: 'CMS Platform', logo: '/tech/wordpress.svg' },
      { name: 'WooCommerce', role: 'E-commerce', logo: '/tech/woocommerce.svg' },
      { name: 'Shopify', role: 'E-commerce Platform', logo: '/tech/shopify.svg' },
      { name: 'OpenCart', role: 'E-commerce CMS', logo: '/tech/opencart.svg' },
      { name: 'Wix', role: 'Website Builder', logo: '/tech/wix.svg' },
      { name: 'Custom PHP', role: 'Custom Themes & Logic', logo: '/tech/php.svg' },
    ],
  },
  {
    category: 'Backend, APIs & Workflow',
    description: 'Reliable tooling for integrations, deployment, and interface planning.',
    items: [
      { name: 'Node.js', role: 'Server Runtime', logo: '/tech/nodejs.svg' },
      { name: 'Java', role: 'Backend Language', logo: '/tech/java.svg' },
      { name: 'Spring Boot', role: 'Java Framework', logo: '/tech/springboot.svg' },
      { name: 'Docker', role: 'Containerization', logo: '/tech/docker.svg' },
      { name: 'REST APIs', role: 'Integrations', logo: '/tech/openapi.svg' },
      { name: 'Git', role: 'Version Control', logo: '/tech/git.svg' },
      { name: 'Figma', role: 'UI/UX Design', logo: '/tech/figma.svg' },
    ],
  },
];

export const WEB_DEV_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery and Requirements',
    description:
      'Understand your business, target audience, key offerings, and project requirements so the scope is clear before design begins.',
  },
  {
    step: '02',
    title: 'Planning and UI/UX Design',
    description:
      'Create the website structure, content flow, wireframes, and visual design direction tailored to your brand identity.',
  },
  {
    step: '03',
    title: 'Website Development',
    description:
      'Build the website using suitable technologies, responsive layouts, semantic markup, and maintainable development practices.',
  },
  {
    step: '04',
    title: 'Testing and Optimization',
    description:
      'Test responsiveness across devices, usability, accessibility, page speed basics, links, and form functionality.',
  },
  {
    step: '05',
    title: 'Launch and Support',
    description:
      'Deploy the website smoothly, review live configuration, and provide agreed post-launch updates and technical support.',
  },
];

export const WEB_DEV_INDUSTRIES = [
  {
    id: 'small-businesses',
    name: 'Small Businesses',
    iconName: 'Store',
    description:
      'Clear, mobile-friendly websites designed to introduce services, establish credibility, and make it easy for customers to get in touch.',
  },
  {
    id: 'startups',
    name: 'Startups',
    iconName: 'Rocket',
    description:
      'Focused product sites and launch-ready landing pages structured to communicate value clearly and evolve as the offering matures.',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    iconName: 'ShoppingCart',
    description:
      'Organized product catalogs, category navigation, and intuitive mobile shopping experiences built for smooth browsing and checkout.',
  },
  {
    id: 'professional-services',
    name: 'Professional Services',
    iconName: 'Briefcase',
    description:
      'Structured service pages, trust-focused layouts, and enquiry flows suited for consultants, advisors, and service-led firms.',
  },
  {
    id: 'restaurants',
    name: 'Restaurants',
    iconName: 'Utensils',
    description:
      'Visual menu presentations, location and hours details, and mobile-first pages tailored for guests discovering your venue on the go.',
  },
  {
    id: 'education',
    name: 'Educational Organizations',
    iconName: 'GraduationCap',
    description:
      'Accessible program pages, admissions information, notices, and structured navigation for students, parents, and faculty.',
  },
  {
    id: 'local-businesses',
    name: 'Local Businesses',
    iconName: 'MapPin',
    description:
      'Locally focused service websites with clear contact options, click-to-call actions, and search-friendly page structure.',
  },
];

export const WEB_DEV_FAQS = [
  {
    question: 'What are website development services?',
    answer:
      'Website development services cover planning, designing, building, testing, and launching websites tailored to your business. Depending on your needs, this can include business websites, custom web portals, e-commerce stores, redesigns, responsive optimization, and ongoing technical maintenance.',
  },
  {
    question: 'How much does website development cost?',
    answer:
      'Website development cost depends on factors such as page count, design complexity, custom features, CMS or e-commerce setup, and integrations. After understanding your requirements during a short consultation, we share a transparent, scoped quotation tailored to your project.',
  },
  {
    question: 'How long does it take to develop a website?',
    answer:
      'The timeline varies based on scope, content readiness, revisions, and technical complexity. A straightforward informational site takes less time than a custom portal or e-commerce store. We outline clear milestones and an estimated schedule in your project scope before work begins.',
  },
  {
    question: 'Will my website be mobile-friendly?',
    answer:
      'Yes. We follow a responsive, mobile-first development approach so your website adapts smoothly across desktop monitors, laptops, tablets, and smartphones with readable typography, accessible navigation, and properly scaled media.',
  },
  {
    question: 'Can you redesign my existing website?',
    answer:
      'Yes. If your current website feels outdated, hard to navigate, or poorly suited for mobile users, we can refresh the layout, visual hierarchy, responsiveness, and underlying structure while carefully planning URL preservation where needed.',
  },
  {
    question: 'Do you develop e-commerce websites?',
    answer:
      'Yes. We develop e-commerce websites using WooCommerce and custom web interfaces, focusing on intuitive product browsing, organized categories, mobile usability, and clear shopping workflows.',
  },
  {
    question: 'Will my website be SEO-friendly?',
    answer:
      'We build every website with an SEO-friendly technical foundation—including semantic HTML, proper heading hierarchy, clean URLs, descriptive image alt text, unique metadata support, and mobile responsiveness. Search visibility also depends on ongoing content, authority, and competition, so we never promise guaranteed rankings.',
  },
  {
    question: 'Do you provide website maintenance?',
    answer:
      'Yes. We offer ongoing website maintenance and technical support covering updates, minor layout or content changes, bug fixes, and routine performance checks based on an agreed support arrangement.',
  },
];

/**
 * Generates linked JSON-LD @graph structured data matching visible page content 1:1.
 * Shared across React WebDevSeo.jsx and static HTML pre-rendering.
 */
export function buildWebDevSchemas() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE_DOMAIN}/#organization`,
        name: SITE_NAME,
        url: `${SITE_DOMAIN}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${SITE_DOMAIN}/#logo`,
          url: `${SITE_DOMAIN}/vj-enterprises-logo.png`,
          caption: `${SITE_NAME} Logo`,
        },
        image: { '@id': `${SITE_DOMAIN}/#logo` },
        email: 'contact@vjenterprisesdigitalsolutions.com',
        telephone: '+91 7447411269',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kanpur',
          addressRegion: 'Uttar Pradesh',
          addressCountry: 'India',
        },
        sameAs: [
          'https://www.linkedin.com/company/vjenterpri1',
          'https://www.instagram.com/vjenterpri1',
          'https://www.facebook.com/vjenterpri1',
        ],
      },
      {
        '@type': 'ImageObject',
        '@id': `${WEB_DEV_CANONICAL_URL}#primaryimage`,
        url: `${SITE_DOMAIN}${WEB_DEV_SEO.image}`,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_DOMAIN}/#website`,
        url: `${SITE_DOMAIN}/`,
        name: SITE_NAME,
        publisher: { '@id': `${SITE_DOMAIN}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${WEB_DEV_CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_DOMAIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Services',
            item: `${SITE_DOMAIN}/services/`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Website Development Services',
            item: WEB_DEV_CANONICAL_URL,
          },
        ],
      },
      {
        '@type': 'WebPage',
        '@id': `${WEB_DEV_CANONICAL_URL}#webpage`,
        url: WEB_DEV_CANONICAL_URL,
        name: WEB_DEV_SEO.title,
        description: WEB_DEV_SEO.description,
        isPartOf: { '@id': `${SITE_DOMAIN}/#website` },
        primaryImageOfPage: { '@id': `${WEB_DEV_CANONICAL_URL}#primaryimage` },
        about: { '@id': `${WEB_DEV_CANONICAL_URL}#service` },
        mainEntity: { '@id': `${WEB_DEV_CANONICAL_URL}#service` },
        breadcrumb: { '@id': `${WEB_DEV_CANONICAL_URL}#breadcrumb` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'Service',
        '@id': `${WEB_DEV_CANONICAL_URL}#service`,
        name: 'Website Development Services',
        serviceType: [
          'Website Development Services',
          'Business Website Development',
          'Custom Website Development',
          'E-commerce Website Development',
          'Website Redesign Services',
          'Responsive Website Development',
          'Website Maintenance',
        ],
        description: WEB_DEV_SEO.description,
        url: WEB_DEV_CANONICAL_URL,
        provider: { '@id': `${SITE_DOMAIN}/#organization` },
        brand: { '@id': `${SITE_DOMAIN}/#organization` },
        areaServed: ['India', 'Global'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Website Development Solutions',
          itemListElement: WEB_DEV_SERVICES.map((item) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: item.title,
              description: item.description,
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${WEB_DEV_CANONICAL_URL}#faq`,
        mainEntity: WEB_DEV_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
