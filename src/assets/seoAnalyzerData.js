/**
 * Single source of truth for Free Website SEO Analyzer SEO metadata,
 * structured data, FAQs, and educational content. Shared by both React
 * (SEOAnalyzer.tsx) and static pre-rendering (scripts/generate-seo.js).
 */

export const SITE_DOMAIN = 'https://vjenterprisesdigitalsolutions.com';
export const SITE_NAME = 'VJ Enterprises Digital Solutions';
export const SEO_ANALYZER_PATH = '/tools/free-seo-analyzer/';
export const SEO_ANALYZER_CANONICAL_URL = `${SITE_DOMAIN}${SEO_ANALYZER_PATH}`;

export const SEO_ANALYZER_META = {
  title: 'Free Website SEO Analyzer – On-Page Audit | VJ Enterprises',
  description:
    'Free Website SEO Analyzer & On-Page SEO Checker. Run a free website SEO analysis and audit titles, meta tags, headings, images & technical SEO with PDF export.',
  keywords: [
    'Free Website SEO Analyzer',
    'Free SEO Checker',
    'Website SEO Audit Tool',
    'On-Page SEO Checker',
    'Free Website SEO Analysis',
    'meta tag checker',
    'heading structure analyzer',
    'image alt text checker',
    'technical SEO checker',
    'free SEO report PDF',
    'VJ Enterprises Digital Solutions',
  ],
  image: '/vj-enterprises-logo.png',
  imageAlt: 'Free Website SEO Analyzer and On-Page SEO Checker by VJ Enterprises Digital Solutions',
  featureList: [
    'Free Website SEO Analysis directly inside your browser using native DOMParser and File APIs',
    'Title tag and meta description length, emptiness, and duplicate checks',
    'Heading hierarchy outline (H1–H6) and skipped-level detection',
    'Image alt attribute accessibility and lazy-loading audit',
    'Internal/external link markup inspection without fake broken-link claims',
    'Technical SEO audit: canonical, robots, viewport, lang, Open Graph, Twitter Card, and JSON-LD',
    'Transparent 100-point estimated on-page SEO score with category breakdown',
    'Downloadable branded PDF SEO audit report generated locally via jsPDF',
  ],
};

export const SEO_ANALYZER_STEPS = [
  {
    step: '01',
    title: 'Choose Your Input Method',
    description:
      'Enter a webpage URL, upload a saved .html file, or paste your raw HTML source into the Free Website SEO Analyzer.',
  },
  {
    step: '02',
    title: 'Run Instant On-Page Checks',
    description:
      'Our On-Page SEO Checker parses the real HTML structure across titles, meta descriptions, headings, images, links, technical tags, and content depth.',
  },
  {
    step: '03',
    title: 'Review Fixes & Export PDF',
    description:
      'Prioritize Critical, Warning, and Opportunity items using code examples, then download a branded PDF report from this Website SEO Audit Tool.',
  },
];

export const SEO_ANALYZER_CHECKS = [
  {
    title: 'Title Tag Optimization (15 pts)',
    detail: 'Verifies title existence, empty values, ideal 30–60 character length, duplicate tags, and placement inside <head>.',
  },
  {
    title: 'Meta Description Audit (10 pts)',
    detail: 'Checks meta description presence, length within 120–160 characters, empty content, and duplicate tags.',
  },
  {
    title: 'Heading Structure H1–H6 (15 pts)',
    detail: 'Audits single H1 usage, H2/H3 subheadings, empty headings, and skipped hierarchy levels with a visual outline.',
  },
  {
    title: 'Image Accessibility & Alt Text (10 pts)',
    detail: 'Flags missing alt attributes, non-decorative empty alts, generic filenames, and lazy-loading adoption.',
  },
  {
    title: 'Internal & External Link Markup (10 pts)',
    detail: 'Reviews internal vs. external counts, missing hrefs, empty anchor text, javascript: URLs, and target="_blank" security.',
  },
  {
    title: 'Technical SEO Signals (25 pts)',
    detail: 'Inspects canonical tags, meta robots (noindex), responsive viewport, HTML lang, charset, Open Graph, Twitter Cards, and JSON-LD.',
  },
  {
    title: 'Content & Semantic Structure (15 pts)',
    detail: 'Measures visible word count, paragraph structure, text-to-HTML ratio, and HTML5 landmarks like <main> and <header>.',
  },
];

export const SEO_ANALYZER_USE_CASES = [
  {
    title: 'Business Owners & Founders',
    detail: 'Run a quick Free Website SEO Analysis before launching a new landing page or redesign to catch missing tags early.',
  },
  {
    title: 'Marketers & SEO Specialists',
    detail: 'Use this Free SEO Checker to validate on-page checklists and export clean PDF audit reports for stakeholders.',
  },
  {
    title: 'Web Developers & Agencies',
    detail: 'Test local or staging HTML files safely before deployment without uploading private drafts to any external server.',
  },
];

export const SEO_ANALYZER_FAQS = [
  {
    question: 'Is this Free Website SEO Analyzer really free with no signup?',
    answer:
      'Yes. You can run unlimited free website SEO analysis checks, review every recommendation, and download branded PDF reports with zero signup, no login, and no credit card required.',
  },
  {
    question: 'What does this On-Page SEO Checker analyze?',
    answer:
      'It evaluates 7 core on-page categories totaling 100 points: title tags, meta descriptions, heading structure (H1–H6), image alt text and lazy loading, link markup, technical SEO (canonical, robots, viewport, lang, Open Graph, Twitter Cards, JSON-LD), and visible content structure.',
  },
  {
    question: 'Why do some external URLs fail with a CORS error?',
    answer:
      'Modern web browsers enforce Cross-Origin Resource Sharing (CORS) rules that prevent client-side JavaScript from reading HTML on other websites unless that site explicitly allows it. For your security and privacy, we never use unsafe third-party CORS proxies. Instead, save the page (Ctrl+S / Cmd+S) and upload the HTML file, or paste the HTML source (Ctrl+U) directly into this Website SEO Audit Tool.',
  },
  {
    question: 'Is my HTML or website data sent to any server?',
    answer:
      'No. Every step—HTML parsing via DOMParser, scoring, recommendations, and PDF generation—runs strictly inside your browser. No backend, database, or third-party API receives your uploaded files or pasted HTML.',
  },
  {
    question: 'Does the SEO score represent my Google ranking?',
    answer:
      'No. The 0–100 score is a transparent, estimated on-page SEO score calculated from verified checks in the provided HTML document. Real Google rankings depend on many factors including backlinks, search intent, site authority, Core Web Vitals, and competition.',
  },
  {
    question: 'Does this Free SEO Checker test for broken links (404)?',
    answer:
      'No. Because browser security blocks arbitrary cross-origin HTTP checks, this tool inspects link markup (internal vs. external, empty anchor text, missing href, javascript: links, and malformed URL syntax) and never falsely claims that a link is broken.',
  },
  {
    question: 'Can it analyze JavaScript-rendered single-page apps (SPAs)?',
    answer:
      'Because this analyzer parses static HTML with the browser DOMParser API without executing untrusted scripts, it evaluates only the raw HTML returned or uploaded. To audit a client-rendered page, paste the rendered outerHTML from your browser DevTools Elements panel.',
  },
];

export function buildSeoAnalyzerSchemas() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${SEO_ANALYZER_CANONICAL_URL}#app`,
      name: 'Free Website SEO Analyzer',
      alternateName: [
        'Free SEO Checker',
        'Website SEO Audit Tool',
        'On-Page SEO Checker',
        'Free Website SEO Analysis',
      ],
      url: SEO_ANALYZER_CANONICAL_URL,
      inLanguage: 'en-IN',
      applicationCategory: 'UtilitiesApplication',
      applicationSubCategory: 'On-Page SEO Audit Tool',
      operatingSystem: 'All',
      browserRequirements: 'Requires a modern browser with JavaScript enabled.',
      isAccessibleForFree: true,
      description: SEO_ANALYZER_META.description,
      keywords: SEO_ANALYZER_META.keywords.slice(0, 5).join(', '),
      image: `${SITE_DOMAIN}${SEO_ANALYZER_META.image}`,
      featureList: SEO_ANALYZER_META.featureList,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_DOMAIN,
        logo: `${SITE_DOMAIN}/vj-enterprises-logo.png`,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_DOMAIN,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_DOMAIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Free Website SEO Analyzer', item: SEO_ANALYZER_CANONICAL_URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: SEO_ANALYZER_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];
}
