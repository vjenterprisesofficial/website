import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { blogPosts } from '../src/assets/blogData.js';
import {
  WHOIS_CANONICAL_URL,
  WHOIS_FAQS,
  WHOIS_SEO,
  buildWhoisSchemas,
} from '../src/assets/whoisSeoData.js';
import {
  WEB_DEV_CANONICAL_URL,
  WEB_DEV_FAQS,
  WEB_DEV_SEO,
  buildWebDevSchemas,
} from '../src/assets/websiteDevelopmentData.js';
import {
  SEO_ANALYZER_CANONICAL_URL,
  SEO_ANALYZER_CHECKS,
  SEO_ANALYZER_FAQS,
  SEO_ANALYZER_META,
  SEO_ANALYZER_STEPS,
  buildSeoAnalyzerSchemas,
} from '../src/assets/seoAnalyzerData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');
const DOMAIN = 'https://vjenterprisesdigitalsolutions.com';

// Verify build exists
if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('Error: Build files not found in dist. Run "npm run build" first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf-8');

const homeFaqs = [
  {
    question: 'What are the key benefits of partnering with VJ Enterprises?',
    answer:
      'Our mission is to empower businesses to leverage technology for growth and efficiency. We provide comprehensive digital solutions, from website development to online marketing, enabling you to focus on your core business while we handle the rest. Our team is dedicated to streamlining your operations and maximizing your digital potential.'
  },
  {
    question: "How do you ensure that your team is the right fit for my company's unique needs?",
    answer:
      'Our team of tech-savvy developers and creative marketers brings a unique blend of expertise. We carefully select team members based on your specific needs, ensuring a personalized and effective approach to crafting digital solutions that fit your goals.'
  },
  {
    question: 'Do you offer integration options for businesses that already use specific software?',
    answer:
      'Yes, we provide custom solutions designed to integrate effortlessly with your existing systems, ensuring minimal disruption and maximum efficiency. We tailor our modules to your specific needs, providing a seamless experience for both you and your customers.'
  },
  {
    question: 'What type of technical support do you provide post-implementation?',
    answer:
      'Our commitment to post-implementation support is unwavering. Our dedicated team is always available to troubleshoot issues, provide system updates, and ensure optimal performance. We offer flexible engagement models to meet your specific needs.'
  },
  {
    question: 'How do you ensure your software solutions are scalable as the business grows?',
    answer:
      'We prioritize long-term sustainability in our solutions. We design systems and websites with flexible data handling, modern technologies, and exceptional coding standards. This robust foundation ensures seamless scalability and enduring value as your business grows.'
  }
];

// Define static routes and their SEO data
const staticRoutes = [
  {
    path: '',
    title: 'Digital Marketing Services | VJ Enterprises',
    description: 'Grow your business with digital marketing services from VJ Enterprises Digital Solutions. Explore SEO, social media marketing, website development and more.',
    keywords: [
      'digital marketing services',
      'digital marketing agency',
      'digital marketing company',
      'SEO services',
      'social media marketing services',
      'website development services',
      'online marketing services',
      'VJ Enterprises Digital Solutions'
    ],
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        name: 'VJ Enterprises Digital Solutions',
        description: 'VJ Enterprises Digital Solutions offers digital marketing services, SEO, social media marketing, website development, WordPress development, and branding solutions for growing businesses.',
        url: `${DOMAIN}/`,
        logo: `${DOMAIN}/vj-enterprises-logo.png`,
        image: `${DOMAIN}/vj-enterprises-logo.png`,
        email: 'contact@vjenterprisesdigitalsolutions.com',
        telephone: '+91 7447411269',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kanpur',
          addressRegion: 'Uttar Pradesh',
          addressCountry: 'India'
        },
        sameAs: [
          'https://www.linkedin.com/company/vjenterpri1',
          'https://www.instagram.com/vjenterpri1',
          'https://www.facebook.com/vjenterpri1'
        ],
        areaServed: ['India', 'Global'],
        serviceType: [
          'Website Development',
          'Web Application Development',
          'SEO Services',
          'Digital Marketing',
          'Social Media Marketing',
          'Google Ads',
          'Meta Ads',
          'Video Editing',
          'Branding and Design',
          'Technical Consulting'
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'VJ Enterprises Digital Solutions',
        url: `${DOMAIN}/`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: homeFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      }
    ]
  },
  {
    path: 'about',
    title: 'About Us | VJ Enterprises Digital Solutions',
    description: 'Learn about VJ Enterprises Digital Solutions, our mission, vision, values, and team approach to IT services and digital marketing.'
  },
  {
    path: 'services',
    title: 'Services | VJ Enterprises Digital Solutions',
    description: 'Full-service website development, web apps, technical SEO, Google & Meta Ads, social media, video editing, and branding from VJ Enterprises Digital Solutions.',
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
      'technical consulting'
    ],
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${DOMAIN}/services/` }
        ]
      }
    ]
  },
  {
    path: 'services/website-development',
    title: WEB_DEV_SEO.title,
    description: WEB_DEV_SEO.description,
    canonical: WEB_DEV_CANONICAL_URL,
    image: WEB_DEV_SEO.image,
    imageAlt: WEB_DEV_SEO.imageAlt,
    keywords: WEB_DEV_SEO.keywords,
    changefreq: 'monthly',
    priority: '0.9',
    schema: buildWebDevSchemas(),
    noscript: `
      <noscript>
        <section style="max-width:860px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.6;">
          <h1>Professional Website Development Services That Help Your Business Grow</h1>
          <p>${WEB_DEV_SEO.description}</p>
          <h2>Frequently Asked Questions</h2>
          ${WEB_DEV_FAQS.map((f) => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('\n          ')}
          <p><a href="${DOMAIN}/">Home</a> | <a href="${DOMAIN}/services/">Services</a> | <a href="${DOMAIN}/portfolio/">Portfolio</a> | <a href="${DOMAIN}/contact/">Contact</a></p>
        </section>
      </noscript>`
  },
  {
    path: 'portfolio',
    title: 'Portfolio | VJ Enterprises Digital Solutions',
    description: 'View portfolio examples across website development, web applications, SEO, digital marketing, branding, and video editing.'
  },
  {
    path: 'careers',
    title: 'Careers | VJ Enterprises Digital Solutions',
    description: 'Join VJ Enterprises and build innovative digital solutions.'
  },
  {
    path: 'contact',
    title: 'Contact Us | VJ Enterprises Digital Solutions',
    description: 'Contact VJ Enterprises Digital Solutions for websites, web applications, SEO, digital marketing, social media, ads, branding, video editing, and consulting.'
  },
  {
    path: 'privacy-policy',
    title: 'Privacy Policy | VJ Enterprises Digital Solutions',
    description: 'Privacy policy for VJ Enterprises Digital Solutions website visitors and enquiry form users.'
  },
  {
    path: 'terms-and-conditions',
    title: 'Terms & Conditions | VJ Enterprises Digital Solutions',
    description: 'Terms and conditions for using the VJ Enterprises Digital Solutions website.'
  },
  {
    path: 'summer-internship',
    title: 'Summer Training & Internship Program 2026 | VJ Enterprises Digital Solutions',
    description: 'Kickstart your career this summer with VJ Enterprises. Choose from 6 specialized domains. Hands-on projects, certification, LOR, and expert mentorship.'
  },
  {
    path: 'blog',
    title: 'Blog & Insights | VJ Enterprises Digital Solutions',
    description: 'Stay updated with the latest digital trends, technical insights, custom WordPress engineering tips, and business growth strategies from VJ Enterprises Digital Solutions.'
  },
  {
    path: 'tools/whois-lookup',
    title: WHOIS_SEO.title,
    description: WHOIS_SEO.description,
    canonical: WHOIS_CANONICAL_URL,
    image: WHOIS_SEO.image,
    imageAlt: WHOIS_SEO.imageAlt,
    keywords: WHOIS_SEO.keywords,
    changefreq: 'weekly',
    priority: '0.9',
    schema: buildWhoisSchemas(),
    noscript: `
      <noscript>
        <section style="max-width:860px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.6;">
          <h1>WHOIS Lookup – Free Domain Information</h1>
          <p>${WHOIS_SEO.description}</p>
          <p>This interactive lookup tool uses official ICANN/IANA RDAP services, Google Public DNS, public IP/ASN lookup, and live SSL certificate inspection directly in your browser. Please enable JavaScript to perform live domain lookups.</p>
          <h2>Frequently Asked Questions</h2>
          ${WHOIS_FAQS.map((f) => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('\n          ')}
          <p><a href="${DOMAIN}/">Home</a> | <a href="${DOMAIN}/services/">Services</a> | <a href="${DOMAIN}/privacy-policy/">Privacy Policy</a> | <a href="${DOMAIN}/contact/">Contact</a></p>
        </section>
      </noscript>`
  },
  {
    path: 'tools/free-seo-analyzer',
    title: SEO_ANALYZER_META.title,
    description: SEO_ANALYZER_META.description,
    canonical: SEO_ANALYZER_CANONICAL_URL,
    image: SEO_ANALYZER_META.image,
    imageAlt: SEO_ANALYZER_META.imageAlt,
    keywords: SEO_ANALYZER_META.keywords,
    changefreq: 'weekly',
    priority: '0.9',
    schema: buildSeoAnalyzerSchemas(),
    noscript: `
      <noscript>
        <section style="max-width:860px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.6;">
          <h1>Free Website SEO Analyzer</h1>
          <p>${SEO_ANALYZER_META.description}</p>
          <p>Run a free website SEO analysis directly in your browser using this Website SEO Audit Tool and On-Page SEO Checker. Please enable JavaScript to use the interactive analyzer and PDF export.</p>
          <h2>How to Run a Free Website SEO Analysis</h2>
          <ol>
          ${SEO_ANALYZER_STEPS.map((s) => `  <li><strong>${s.title}:</strong> ${s.description}</li>`).join('\n          ')}
          </ol>
          <h2>What Our On-Page SEO Checker Audits</h2>
          <ul>
          ${SEO_ANALYZER_CHECKS.map((c) => `  <li><strong>${c.title}:</strong> ${c.detail}</li>`).join('\n          ')}
          </ul>
          <h2>Frequently Asked Questions</h2>
          ${SEO_ANALYZER_FAQS.map((f) => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('\n          ')}
          <p><a href="${DOMAIN}/">Home</a> | <a href="${DOMAIN}/tools/whois-lookup/">WHOIS Lookup</a> | <a href="${DOMAIN}/services/">SEO Services</a> | <a href="${DOMAIN}/blog/seo-vs-google-ads-small-business/">SEO vs Google Ads Guide</a> | <a href="${DOMAIN}/blog/">Blog</a> | <a href="${DOMAIN}/contact/">Contact</a></p>
        </section>
      </noscript>`
  }
];

// Helper to inject SEO tags into HTML template
function generateSeoHtml(title, description, routePath, options = {}) {
  let html = baseHtml;
  const canonicalUrl = options.canonical || (routePath === '' ? `${DOMAIN}/` : `${DOMAIN}/${routePath}/`);
  const imageUrl = options.image 
    ? (options.image.startsWith('http') ? options.image : `${DOMAIN}${options.image}`)
    : `${DOMAIN}/vj-enterprises-logo.png`;

  // 1. Replace title
  const titleRegex = /<title>[\s\S]*?<\/title>/i;
  const newTitle = `<title>${title}</title>`;
  if (titleRegex.test(html)) {
    html = html.replace(titleRegex, newTitle);
  } else {
    html = html.replace('</head>', `  ${newTitle}\n</head>`);
  }

  // 2. Replace description
  const descRegex = /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i;
  const newDesc = `<meta name="description" content="${description}" />`;
  if (descRegex.test(html)) {
    html = html.replace(descRegex, newDesc);
  } else {
    html = html.replace('</head>', `  ${newDesc}\n</head>`);
  }

  // 3. Construct other meta tags
  let extraMeta = `
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="alternate" hreflang="en-IN" href="${canonicalUrl}" />
  <link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta property="og:site_name" content="VJ Enterprises Digital Solutions" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="${options.type || 'website'}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${imageUrl}" />
  ${options.imageAlt ? `<meta property="og:image:alt" content="${options.imageAlt}" />` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${imageUrl}" />
  ${options.imageAlt ? `<meta name="twitter:image:alt" content="${options.imageAlt}" />` : ''}
  `;

  if (options.keywords && options.keywords.length > 0) {
    extraMeta += `  <meta name="keywords" content="${options.keywords.join(', ')}" />\n`;
  }

  if (options.schema) {
    extraMeta += `  <script type="application/ld+json" data-schema="page">${JSON.stringify(options.schema)}</script>\n`;
  }

  html = html.replace('</head>', `${extraMeta}\n</head>`);
  if (options.noscript) {
    html = html.replace('</body>', `${options.noscript}\n</body>`);
  }
  return html;
}

console.log('Generating pre-rendered static HTML files for SEO...');

// Process static routes
for (const route of staticRoutes) {
  const dirPath = path.join(DIST_DIR, route.path);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  const seoHtml = generateSeoHtml(route.title, route.description, route.path, {
    canonical: route.canonical,
    image: route.image,
    imageAlt: route.imageAlt,
    keywords: route.keywords,
    schema: route.schema,
    noscript: route.noscript
  });
  fs.writeFileSync(path.join(dirPath, 'index.html'), seoHtml, 'utf-8');
  console.log(`- Generated static route: /${route.path}`);
}

// Process blog routes
for (const post of blogPosts) {
  const routePath = `blog/${post.slug}`;
  const dirPath = path.join(DIST_DIR, routePath);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  const postTitle = `${post.seoTitle || post.title} | VJ Enterprises Digital Solutions`;
  const postDesc = post.metaDescription || post.excerpt;

  // JSON-LD Blog Schema
  const fullImageUrl = post.image.startsWith('http') ? post.image : `${DOMAIN}${post.image}`;
  const publishIso = post.isoDate || "2026-07-08T10:00:00+05:30";
  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": postDesc,
    "image": [fullImageUrl],
    "datePublished": publishIso,
    "dateModified": publishIso,
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "VJ Enterprises Digital Solutions",
      "logo": {
        "@type": "ImageObject",
        "url": `${DOMAIN}/vj-enterprises-logo.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${DOMAIN}/${routePath}/`
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${DOMAIN}/` },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${DOMAIN}/blog/` },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": `${DOMAIN}/${routePath}/` }
    ]
  };

  const postSchema = post.faqs?.length
    ? [
        blogPostingSchema,
        breadcrumbSchema,
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": post.faqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.answer
            }
          }))
        }
      ]
    : [blogPostingSchema, breadcrumbSchema];

  const blogNoscript = `
      <noscript>
        <article style="max-width:820px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.6;">
          <p><a href="${DOMAIN}/">Home</a> / <a href="${DOMAIN}/blog/">Blog</a> / ${post.title}</p>
          <h1>${post.title}</h1>
          <p>${postDesc}</p>
          <p>Published ${post.date} by ${post.author}.</p>
          ${post.content
            .filter((b) => b.type === 'heading' || b.type === 'paragraph')
            .slice(0, 12)
            .map((b) => (b.type === 'heading' ? `<h${b.level || 2}>${b.text}</h${b.level || 2}>` : `<p>${b.text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')}</p>`))
            .join('\n          ')}
          <p><a href="${DOMAIN}/tools/free-seo-analyzer/">Analyze Your Website SEO for Free</a> | <a href="${DOMAIN}/services/">Services</a> | <a href="${DOMAIN}/contact/">Contact</a></p>
        </article>
      </noscript>`;

  const seoHtml = generateSeoHtml(postTitle, postDesc, routePath, {
    type: 'article',
    image: post.image,
    imageAlt: post.imageAlt || post.title,
    keywords: post.keywords,
    schema: postSchema,
    noscript: blogNoscript
  });

  fs.writeFileSync(path.join(dirPath, 'index.html'), seoHtml, 'utf-8');
  console.log(`- Generated blog route: /${routePath}`);
}

// Update sitemap.xml
console.log('Generating dynamic sitemap.xml...');
const buildDate = new Date().toISOString().split('T')[0];
let sitemapUrls = [
  ...staticRoutes.map(r => ({
    loc: r.canonical || (r.path === '' ? `${DOMAIN}/` : `${DOMAIN}/${r.path}/`),
    lastmod: buildDate,
    changefreq: r.changefreq || (r.path === '' ? 'weekly' : 'monthly'),
    priority: r.priority || (r.path === '' ? '1.0' : (r.path === 'services' ? '0.9' : '0.8'))
  })),
  ...blogPosts.map(p => ({
    loc: `${DOMAIN}/blog/${p.slug}/`,
    lastmod: (p.isoDate || buildDate).split('T')[0],
    changefreq: 'monthly',
    priority: '0.8'
  }))
];

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapContent, 'utf-8');
// Also write to public/sitemap.xml so it persists in the source directory
fs.writeFileSync(path.join(__dirname, '../public/sitemap.xml'), sitemapContent, 'utf-8');
console.log('- Generated sitemap.xml in dist/ and public/');

console.log('SEO generation complete!');
