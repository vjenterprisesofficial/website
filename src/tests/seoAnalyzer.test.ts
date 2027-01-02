import { describe, expect, it, vi, afterEach } from 'vitest';
import { validateWebsiteUrl, resolveSameOriginPath } from '../utils/urlValidator';
import { fetchHtmlFromUrl, parseHtmlSafely, validateHtmlFile, MAX_HTML_BYTES } from '../utils/htmlParser';
import { analyzeHtmlString } from '../services/htmlAnalyzer';
import { CATEGORY_MAX_SCORES, getScoreBand } from '../services/seoScoring';

const WELL_OPTIMIZED_HTML = `<!doctype html>
<html lang="en-IN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Free Website SEO Analyzer | VJ Enterprises</title>
    <meta name="description" content="Analyze your website on-page SEO for free with actionable tips covering titles, descriptions, headings, images, links, and technical SEO tags." />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://vjenterprisesdigitalsolutions.com/tools/free-seo-analyzer/" />
    <link rel="icon" href="/favicon.png" />
    <meta property="og:title" content="Free Website SEO Analyzer" />
    <meta property="og:description" content="Analyze on-page SEO directly in your browser." />
    <meta property="og:image" content="https://vjenterprisesdigitalsolutions.com/og.png" />
    <meta property="og:url" content="https://vjenterprisesdigitalsolutions.com/tools/free-seo-analyzer/" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Free Website SEO Analyzer" />
    <meta name="twitter:description" content="Analyze on-page SEO directly in your browser." />
    <meta name="twitter:image" content="https://vjenterprisesdigitalsolutions.com/og.png" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebApplication", "name": "Free Website SEO Analyzer" },
          { "@type": "FAQPage", "mainEntity": [] }
        ]
      }
    </script>
  </head>
  <body>
    <header><nav><a href="/services/">Services</a> <a href="/contact/">Contact</a></nav></header>
    <main>
      <h1>Free Website SEO Analyzer</h1>
      <section>
        <h2>How On-Page SEO Analysis Works</h2>
        <p>${'Search engines evaluate titles, meta descriptions, clean heading structures, descriptive image alt text, semantic HTML landmarks, and accurate technical metadata to understand every webpage clearly. '.repeat(8)}</p>
        <h3>Detailed Technical Checks</h3>
        <p>${'Running checks locally inside your browser protects private drafts and gives immediate actionable recommendations with transparent scoring across seven core categories. '.repeat(8)}</p>
        <img src="/hero.webp" alt="SEO analyzer dashboard showing score breakdown" width="800" height="450" />
        <img src="/chart.webp" alt="Category score progress indicators for technical SEO" width="600" height="360" loading="lazy" />
        <p>Learn more at <a href="https://developers.google.com/search" target="_blank" rel="noopener noreferrer">Google Search Central</a>.</p>
      </section>
    </main>
    <footer><p>VJ Enterprises Digital Solutions</p></footer>
  </body>
</html>`;

describe('urlValidator', () => {
  it('accepts valid HTTPS URLs and normalizes bare domains', () => {
    const full = validateWebsiteUrl('https://example.com/page?a=1', 'https://vjenterprisesdigitalsolutions.com');
    expect(full.valid).toBe(true);
    expect(full.normalizedUrl).toBe('https://example.com/page?a=1');
    expect(full.isSameOrigin).toBe(false);

    const bare = validateWebsiteUrl('example.com');
    expect(bare.valid).toBe(true);
    expect(bare.normalizedUrl).toBe('https://example.com/');
  });

  it('detects same-origin URLs accurately', () => {
    const res = validateWebsiteUrl(
      'https://vjenterprisesdigitalsolutions.com/services/',
      'https://vjenterprisesdigitalsolutions.com'
    );
    expect(res.valid).toBe(true);
    expect(res.isSameOrigin).toBe(true);
  });

  it('rejects empty, malformed, credentialed, and dangerous protocols', () => {
    expect(validateWebsiteUrl('').valid).toBe(false);
    expect(validateWebsiteUrl('javascript:alert(1)').valid).toBe(false);
    expect(validateWebsiteUrl('data:text/html,<h1>Hi</h1>').valid).toBe(false);
    expect(validateWebsiteUrl('file:///etc/passwd').valid).toBe(false);
    expect(validateWebsiteUrl('https://user:pass@example.com').valid).toBe(false);
    expect(validateWebsiteUrl('not a domain').valid).toBe(false);
    expect(validateWebsiteUrl('http://invalid').valid).toBe(false);
  });

  it('resolves same-origin relative paths and rejects cross-origin ones', () => {
    const ok = resolveSameOriginPath('/services/', 'https://vjenterprisesdigitalsolutions.com');
    expect(ok.valid).toBe(true);
    expect(ok.normalizedUrl).toBe('https://vjenterprisesdigitalsolutions.com/services/');

    const blocked = resolveSameOriginPath(
      'https://other-site.com/services/',
      'https://vjenterprisesdigitalsolutions.com'
    );
    expect(blocked.valid).toBe(false);
  });
});

describe('htmlParser', () => {
  it('rejects empty input, plain text without tags, and oversized HTML', () => {
    expect(parseHtmlSafely('   ').ok).toBe(false);
    expect(parseHtmlSafely('just plain text with no html').ok).toBe(false);
    expect(parseHtmlSafely(`<p>${'a'.repeat(MAX_HTML_BYTES + 10)}</p>`).ok).toBe(false);
  });

  it('validates uploaded HTML files safely', () => {
    const validFile = new File(['<html><body><h1>Test</h1></body></html>'], 'index.html', {
      type: 'text/html',
    });
    expect(validateHtmlFile(validFile).ok).toBe(true);

    const wrongType = new File(['console.log(1)'], 'script.js', { type: 'application/javascript' });
    expect(validateHtmlFile(wrongType).ok).toBe(false);

    const emptyFile = new File([''], 'empty.html', { type: 'text/html' });
    expect(validateHtmlFile(emptyFile).ok).toBe(false);
  });
});

describe('seoScoring invariants', () => {
  it('category max scores sum strictly to 100', () => {
    const sum = Object.values(CATEGORY_MAX_SCORES).reduce((acc, n) => acc + n, 0);
    expect(sum).toBe(100);
  });

  it('maps score bands accurately', () => {
    expect(getScoreBand(100)).toBe('Excellent');
    expect(getScoreBand(90)).toBe('Excellent');
    expect(getScoreBand(89)).toBe('Good');
    expect(getScoreBand(75)).toBe('Good');
    expect(getScoreBand(74)).toBe('Needs Improvement');
    expect(getScoreBand(50)).toBe('Needs Improvement');
    expect(getScoreBand(49)).toBe('Poor');
    expect(getScoreBand(0)).toBe('Poor');
  });
});

describe('htmlAnalyzer & recommendations', () => {
  it('scores a well-optimized page as Excellent (90–100)', () => {
    const res = analyzeHtmlString(WELL_OPTIMIZED_HTML, {
      method: 'url',
      label: 'https://vjenterprisesdigitalsolutions.com/tools/free-seo-analyzer/',
      url: 'https://vjenterprisesdigitalsolutions.com/tools/free-seo-analyzer/',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const { rawAnalysis, score, issues } = res.result;
    expect(score.totalScore).toBeGreaterThanOrEqual(90);
    expect(score.band).toBe('Excellent');
    expect(score.categories.reduce((s, c) => s + c.score, 0)).toBe(score.totalScore);
    expect(score.counts.critical).toBe(0);

    expect(rawAnalysis.title.primaryTitle).toBe('Free Website SEO Analyzer | VJ Enterprises');
    expect(rawAnalysis.headings.h1Count).toBe(1);
    expect(rawAnalysis.headings.hierarchyIssues).toHaveLength(0);
    expect(rawAnalysis.images.missingAltCount).toBe(0);
    expect(rawAnalysis.images.lazyLoadedCount).toBe(1);
    expect(rawAnalysis.links.internalCount).toBe(2);
    expect(rawAnalysis.links.externalCount).toBe(1);
    expect(rawAnalysis.technical.structuredData.types).toContain('WebApplication');
    expect(rawAnalysis.technical.structuredData.types).toContain('FAQPage');
    expect(rawAnalysis.content.wordCount).toBeGreaterThan(300);

    // Every issue must include all required fields
    for (const issue of issues) {
      expect(issue.title.length).toBeGreaterThan(0);
      expect(issue.explanation.length).toBeGreaterThan(0);
      expect(issue.whyItMatters.length).toBeGreaterThan(0);
      expect(issue.recommendation.length).toBeGreaterThan(0);
    }
  });

  it('detects missing title, missing meta description, missing H1, missing alt, noindex, and invalid JSON-LD', () => {
    const badHtml = `<!doctype html>
      <html>
        <head>
          <meta name="robots" content="noindex, nofollow" />
          <script type="application/ld+json">{ invalid json }</script>
        </head>
        <body>
          <script>window.__shouldNotExecute = true;</script>
          <h3>Skipped straight to H3</h3>
          <img src="photo.jpg" />
          <img src="decor.svg" alt="" role="presentation" />
          <img src="hero.png" alt="IMG_1234.jpg" />
          <a>No href link</a>
          <a href="javascript:void(0)">JS link</a>
          <a href="https://external.example" target="_blank"></a>
        </body>
      </html>`;

    const res = analyzeHtmlString(badHtml, {
      method: 'paste',
      label: 'Pasted HTML Source',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    // Script must never have executed
    expect((window as unknown as Record<string, unknown>).__shouldNotExecute).toBeUndefined();

    const { rawAnalysis, score, issues } = res.result;
    expect(score.totalScore).toBeLessThan(40);
    expect(score.band).toBe('Poor');

    expect(rawAnalysis.title.exists).toBe(false);
    expect(rawAnalysis.metaDescription.exists).toBe(false);
    expect(rawAnalysis.headings.hasH1).toBe(false);
    expect(rawAnalysis.images.missingAltCount).toBe(1);
    expect(rawAnalysis.images.decorativeEmptyAltCount).toBe(1);
    expect(rawAnalysis.images.shortOrGenericAltCount).toBe(1);
    expect(rawAnalysis.links.missingHrefCount).toBe(1);
    expect(rawAnalysis.links.javascriptHrefCount).toBe(1);
    expect(rawAnalysis.links.emptyAnchorTextCount).toBe(1);
    expect(rawAnalysis.links.unsafeBlankCount).toBe(1);
    expect(rawAnalysis.technical.robots.isNoindex).toBe(true);
    expect(rawAnalysis.technical.structuredData.invalidJsonLdCount).toBe(1);

    const ids = new Set(issues.map((i) => i.id));
    expect(ids.has('title-missing')).toBe(true);
    expect(ids.has('meta-desc-missing')).toBe(true);
    expect(ids.has('h1-missing')).toBe(true);
    expect(ids.has('images-missing-alt')).toBe(true);
    expect(ids.has('tech-robots-noindex')).toBe(true);
    expect(ids.has('tech-schema-invalid')).toBe(true);
    expect(ids.has('tech-viewport-missing')).toBe(true);
    expect(ids.has('tech-lang-missing')).toBe(true);
  });

  it('flags duplicate titles, multiple meta descriptions, multiple H1s, and skipped heading levels', () => {
    const dupHtml = `<!doctype html>
      <html lang="en">
        <head>
          <title>First Title That Is Long Enough To Pass</title>
          <title>Second Duplicate Title</title>
          <meta name="description" content="First meta description." />
          <meta name="description" content="Second meta description." />
          <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />
        </head>
        <body>
          <h1>Main Heading One</h1>
          <h1>Main Heading Two</h1>
          <h3>Jumped directly to H3</h3>
          <h2></h2>
          <p>Some body text ignoring script content.</p>
          <script>const secret = "do not count these words in word count";</script>
        </body>
      </html>`;

    const res = analyzeHtmlString(dupHtml, {
      method: 'file',
      label: 'duplicate-test.html',
      fileName: 'duplicate-test.html',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const { rawAnalysis, issues } = res.result;
    expect(rawAnalysis.title.hasDuplicates).toBe(true);
    expect(rawAnalysis.metaDescription.hasMultiple).toBe(true);
    expect(rawAnalysis.headings.hasMultipleH1).toBe(true);
    expect(rawAnalysis.headings.emptyHeadingCount).toBe(1);
    expect(rawAnalysis.headings.hierarchyIssues.length).toBeGreaterThan(0);
    expect(rawAnalysis.technical.viewport.disablesZoom).toBe(true);
    expect(rawAnalysis.content.sampleText).not.toContain('secret');

    const ids = new Set(issues.map((i) => i.id));
    expect(ids.has('title-duplicate')).toBe(true);
    expect(ids.has('meta-desc-multiple')).toBe(true);
    expect(ids.has('h1-multiple')).toBe(true);
    expect(ids.has('heading-hierarchy-skip')).toBe(true);
    expect(ids.has('heading-empty')).toBe(true);
    expect(ids.has('tech-viewport-no-zoom')).toBe(true);
  });

  it('recognizes aria-label and nested img alt as accessible link names', () => {
    const html = `<!doctype html>
      <html lang="en">
        <head><title>Accessible Links Demo Page Example</title></head>
        <body>
          <h1>Accessible Links</h1>
          <a href="/home" aria-label="Go to homepage"><svg></svg></a>
          <a href="/logo"><img src="/logo.png" alt="VJ Enterprises Logo" /></a>
          <a href="/empty"><span></span></a>
        </body>
      </html>`;

    const res = analyzeHtmlString(html, { method: 'paste', label: 'links.html' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.result.rawAnalysis.links.emptyAnchorTextCount).toBe(1);
  });
});

describe('fetchHtmlFromUrl with Cloudflare Worker endpoint', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('retrieves HTML through configured worker endpoint for cross-origin URLs', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          finalUrl: 'https://eywa.com/',
          statusCode: 200,
          contentType: 'text/html; charset=utf-8',
          byteSize: 42,
          html: '<html><head><title>Eywa</title></head><body><h1>Hi</h1></body></html>',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchHtmlFromUrl(
      'https://eywa.com',
      undefined,
      'https://vj-seo-html-fetcher.example.workers.dev/'
    );

    expect(res.ok).toBe(true);
    expect(res.html).toContain('<title>Eywa</title>');
    expect(res.finalUrl).toBe('https://eywa.com/');
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = String(mockFetch.mock.calls[0][0]);
    expect(calledUrl).toBe(
      'https://vj-seo-html-fetcher.example.workers.dev/?url=https%3A%2F%2Feywa.com%2F'
    );
  });

  it('surfaces honest blocked error when target site rejects automated retrieval', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: false,
          errorType: 'blocked',
          statusCode: 403,
          message: 'The target website blocked automated retrieval (HTTP 403).',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchHtmlFromUrl(
      'https://protected.example.com',
      undefined,
      'https://vj-seo-html-fetcher.example.workers.dev'
    );

    expect(res.ok).toBe(false);
    expect(res.errorType).toBe('blocked');
    expect(res.statusCode).toBe(403);
  });

  it('reports CORS error when no worker endpoint is configured and direct fetch fails', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchHtmlFromUrl('https://eywa.com', undefined, '');
    expect(res.ok).toBe(false);
    expect(res.errorType).toBe('cors');
  });
});
