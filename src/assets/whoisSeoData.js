/**
 * Single source of truth for WHOIS Lookup SEO metadata, structured data,
 * FAQs, and educational content. Shared by both React (WhoisLookup.jsx)
 * and static pre-rendering (scripts/generate-seo.js) to prevent drift.
 */

export const SITE_DOMAIN = 'https://vjenterprisesdigitalsolutions.com';
export const SITE_NAME = 'VJ Enterprises Digital Solutions';
export const WHOIS_PATH = '/tools/whois-lookup/';
export const WHOIS_CANONICAL_URL = `${SITE_DOMAIN}${WHOIS_PATH}`;

export const WHOIS_SEO = {
  title: 'WHOIS Lookup – Free Domain Information | VJ Enterprises',
  description:
    'Use our free WHOIS Lookup tool to check domain registrar, registration date, expiry date, remaining days, DNS records, hosting information and SSL certificate details.',
  keywords: [
    'WHOIS lookup',
    'free WHOIS lookup',
    'WHOIS lookup India',
    'domain information checker',
    'domain expiry checker',
    'check domain registrar',
    'RDAP lookup',
    'DNS record checker',
    'SPF record lookup',
    'SSL certificate checker',
    '.in domain WHOIS lookup',
    'hosting provider checker',
  ],
  image: '/vj-enterprises-logo.png',
  imageAlt: 'WHOIS Lookup – Free Domain Information tool by VJ Enterprises Digital Solutions',
  featureList: [
    'Official ICANN and IANA RDAP domain registration lookup (.com, .in, and supported TLDs)',
    'Domain registrar name, IANA Registrar ID, registration date, and expiry date (UTC)',
    'Accurate days remaining counter with Active, Expiring Soon, and Expired status classification',
    'Original EPP and RDAP domain status codes and authoritative nameservers',
    'Google Public DNS lookup for A, AAAA, CNAME, MX, NS, and TXT records',
    'Dedicated SPF policy detection strictly from v=spf1 TXT records',
    'Public IP/ASN hosting and network lookup with CDN/proxy detection',
    'Live SSL/TLS certificate availability, issuer, protocol, and validity date check',
  ],
};

export const WHOIS_HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Enter a domain name',
    description:
      'Type any public domain name such as example.com or example.in. You can also paste a full URL and the tool will automatically extract the hostname.',
  },
  {
    step: '02',
    title: 'Review live registration & DNS data',
    description:
      'We query authoritative ICANN/IANA RDAP servers, Google Public DNS, public IP/ASN directories, and live TLS inspection services directly for real-time results.',
  },
  {
    step: '03',
    title: 'Inspect hosting, SPF & SSL health',
    description:
      'Check remaining days until expiry, raw EPP status codes, nameservers, CNAME/TXT/SPF records, CDN or network indicators, and live SSL certificate validity.',
  },
  {
    step: '04',
    title: 'Fix issues with confidence',
    description:
      'Use the domain status, DNS records, and SSL details to plan renewals, email authentication updates, or website migrations.',
  },
];

export const WHOIS_USE_CASES = [
  {
    title: 'Domain Expiry Monitoring',
    detail: 'Check exact registration dates, expiry dates, and days remaining before a critical business domain lapses.',
  },
  {
    title: 'DNS & SPF Troubleshooting',
    detail: 'Verify A, AAAA, CNAME, MX, NS, TXT, and v=spf1 email authentication records after migrations or DNS changes.',
  },
  {
    title: 'SSL/TLS Certificate Audits',
    detail: 'Confirm live HTTPS certificate issuer, protocol version, and validity dates rather than relying on cached logs.',
  },
  {
    title: 'Technical & Agency Audits',
    detail: 'Quickly inspect registrar details, nameservers, EPP status locks, and CDN/edge proxy usage for client sites.',
  },
];

export const WHOIS_PUBLIC_FIELDS = [
  'Domain name and authoritative registry details',
  'Registrar name and IANA Registrar ID (when published)',
  'Registration, last-changed, and expiry dates (UTC)',
  'Calculated days remaining and status classification',
  'Original EPP / RDAP status codes and nameservers',
  'Public DNS records: A, AAAA, CNAME, MX, NS, and TXT',
  'Identified SPF policies (strictly from v=spf1 TXT records)',
  'Visible IP address, ASN/network provider, and CDN/proxy notice',
  'Live SSL/TLS availability, issuer, protocol, and validity dates',
];

export const WHOIS_EXCLUDED_FIELDS = [
  'Private WHOIS or domain-privacy proxy contact records',
  'Hidden registrant names, home addresses, or ID documents',
  'Personal email addresses or phone numbers',
  'Email harvesting, scraping, or unauthorized port scanning',
  'Access-control bypassing or hidden origin-IP discovery',
  'Legal ownership proofs or domain title guarantees',
];

export const WHOIS_FAQS = [
  {
    question: 'What is the difference between WHOIS and RDAP?',
    answer:
      'RDAP (Registration Data Access Protocol) is ICANN’s official modern successor to legacy port-43 WHOIS. It delivers structured, machine-readable JSON over HTTPS directly from authoritative domain registries via the IANA bootstrap registry.',
  },
  {
    question: 'Can I check .in and .com domain registration details for free?',
    answer:
      'Yes. Our free WHOIS Lookup supports .com, .in, and every domain extension that publishes an HTTPS RDAP server in the official IANA bootstrap registry—plus live DNS, hosting/network, and SSL checks with no account or signup required.',
  },
  {
    question: 'How do I check when a domain expires and how many days remain?',
    answer:
      'Enter the domain name in the search box above. When the authoritative registry publishes an expiration event via RDAP, the Domain Overview card displays the UTC expiry date, exact days remaining, and a status label of Active, Expiring Soon (30 days or less), or Expired.',
  },
  {
    question: 'Why are some domain details missing or marked "Not Available"?',
    answer:
      'Some country-code extensions (ccTLDs) do not yet publish HTTPS RDAP servers in the official IANA bootstrap registry, or certain registries restrict browser cross-origin (CORS) requests or redact fields under privacy laws such as GDPR. When one provider is unavailable, DNS, hosting, or SSL data still displays where possible.',
  },
  {
    question: 'How are DNS and SPF records checked?',
    answer:
      'We query Google Public DNS over HTTPS (dns.google) for A, AAAA, CNAME, MX, NS, and TXT records. SPF policies are strictly identified from TXT records beginning with v=spf1 so unrelated verification TXT records are never mislabeled as SPF.',
  },
  {
    question: 'Does this tool reveal private registrant contact information?',
    answer:
      'No. In line with registry privacy policies and applicable Indian privacy standards including the Digital Personal Data Protection Act, 2023 (DPDP Act, 2023), this tool strictly processes publicly available technical domain registration, DNS, network, and SSL details only.',
  },
  {
    question: 'Why does hosting sometimes show Cloudflare, Fastly, or another CDN?',
    answer:
      'When a website sits behind a CDN, WAF, or edge proxy (such as Cloudflare, Fastly, Akamai, or GitHub Pages), public DNS only exposes the proxy’s IP address. Because the origin server IP is intentionally concealed, we clearly label the edge network instead of guessing the origin hosting provider.',
  },
  {
    question: 'How is SSL certificate validity checked?',
    answer:
      'We do not treat historical Certificate Transparency (CT) logs as proof of current SSL validity. When the live TLS inspection service is available, it checks the current certificate chain and validity window on port 443. If live inspection cannot be completed securely, the status is honestly shown as Not Available.',
  },
  {
    question: 'Can I use these results as legal proof of domain ownership?',
    answer:
      'No. This tool is intended purely for informational, technical, and website-administration checks. Always confirm official registration records directly with the domain registrar or authoritative registry for legal or dispute matters.',
  },
];

/**
 * Generates JSON-LD structured data matching visible page content 1:1.
 * Shared across React SEO.jsx and static HTML pre-rendering.
 */
export function buildWhoisSchemas() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${WHOIS_CANONICAL_URL}#app`,
      name: WHOIS_SEO.title.replace(/\s*\|\s*VJ Enterprises$/, ''),
      alternateName: 'Free WHOIS & RDAP Domain Checker',
      url: WHOIS_CANONICAL_URL,
      inLanguage: 'en-IN',
      applicationCategory: 'UtilitiesApplication',
      applicationSubCategory: 'Domain & DNS Diagnostic Tool',
      operatingSystem: 'All',
      browserRequirements: 'Requires a modern browser with JavaScript enabled.',
      isAccessibleForFree: true,
      description: WHOIS_SEO.description,
      image: `${SITE_DOMAIN}${WHOIS_SEO.image}`,
      featureList: WHOIS_SEO.featureList,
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
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_DOMAIN}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'WHOIS Lookup',
          item: WHOIS_CANONICAL_URL,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: WHOIS_FAQS.map((faq) => ({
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
