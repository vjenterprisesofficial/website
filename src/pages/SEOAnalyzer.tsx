import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import AnalysisMethodSelector from '../components/AnalysisMethodSelector';
import SEOInput, { type SeoInputError } from '../components/SEOInput';
import SEOResults from '../components/SEOResults';
import type { AnalysisMethod, SeoAnalysisResult } from '../types/seo';
import {
  SEO_ANALYZER_CANONICAL_URL,
  SEO_ANALYZER_CHECKS,
  SEO_ANALYZER_FAQS,
  SEO_ANALYZER_META,
  SEO_ANALYZER_STEPS,
  SEO_ANALYZER_USE_CASES,
  buildSeoAnalyzerSchemas,
} from '../assets/seoAnalyzerData.js';
import { fetchHtmlFromUrl, readHtmlFile } from '../utils/htmlParser';
import { validateWebsiteUrl } from '../utils/urlValidator';
import { analyzeHtmlString } from '../services/htmlAnalyzer';
import '../styles/seo-analyzer.css';

function ResultsSkeleton() {
  return (
    <div className="space-y-5" aria-label="Analyzing HTML document" role="status">
      <div className="seo-card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="seo-skeleton h-36 w-36 shrink-0 rounded-full" />
          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="seo-skeleton h-20 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
      <div className="seo-card grid grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="seo-skeleton h-16 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function SEOAnalyzer() {
  const [method, setMethod] = useState<AnalysisMethod>('url');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<SeoInputError | null>(null);
  const [result, setResult] = useState<SeoAnalysisResult | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const seoSchema = useMemo(() => buildSeoAnalyzerSchemas(), []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const scrollToResults = () => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleMethodChange = (nextMethod: AnalysisMethod) => {
    setMethod(nextMethod);
    setError(null);
  };

  const handleAnalyzeUrl = async (rawUrl: string) => {
    setError(null);
    const validation = validateWebsiteUrl(rawUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      setError({ type: 'validation', message: validation.error ?? 'Invalid URL.' });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setResult(null);

    const fetchRes = await fetchHtmlFromUrl(validation.normalizedUrl, controller.signal);
    if (controller.signal.aborted) return;

    if (!fetchRes.ok || !fetchRes.html) {
      setLoading(false);
      setError({
        type: fetchRes.errorType ?? 'network',
        message: fetchRes.message ?? 'Could not retrieve HTML from the specified URL.',
      });
      return;
    }

    const analysis = analyzeHtmlString(fetchRes.html, {
      method: fetchRes.isSameOrigin ? 'same-origin' : 'url',
      label: fetchRes.finalUrl ?? validation.normalizedUrl,
      url: fetchRes.finalUrl ?? validation.normalizedUrl,
      isSameOrigin: fetchRes.isSameOrigin,
    });

    setLoading(false);
    if (!analysis.ok) {
      setError({ type: 'parse', message: analysis.error });
      return;
    }

    setResult(analysis.result);
    scrollToResults();
  };

  const handleAnalyzeFile = async (file: File) => {
    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const html = await readHtmlFile(file);
      const analysis = analyzeHtmlString(html, {
        method: 'file',
        label: file.name,
        fileName: file.name,
      });

      setLoading(false);
      if (!analysis.ok) {
        setError({ type: 'parse', message: analysis.error });
        return;
      }

      setResult(analysis.result);
      scrollToResults();
    } catch (err) {
      setLoading(false);
      setError({
        type: 'parse',
        message: err instanceof Error ? err.message : 'Unable to read the uploaded file.',
      });
    }
  };

  const handleAnalyzePaste = (html: string, referenceUrl?: string) => {
    setError(null);
    let validatedRefUrl: string | undefined;

    if (referenceUrl) {
      const check = validateWebsiteUrl(referenceUrl);
      if (!check.valid || !check.normalizedUrl) {
        setError({
          type: 'validation',
          message: `Optional page URL is invalid: ${check.error}`,
        });
        return;
      }
      validatedRefUrl = check.normalizedUrl;
    }

    setLoading(true);
    setResult(null);

    const analysis = analyzeHtmlString(html, {
      method: 'paste',
      label: validatedRefUrl ? `${validatedRefUrl} (pasted HTML)` : 'Pasted HTML Source',
      url: validatedRefUrl,
    });

    setLoading(false);
    if (!analysis.ok) {
      setError({ type: 'parse', message: analysis.error });
      return;
    }

    setResult(analysis.result);
    scrollToResults();
  };

  return (
    <div className="seo-analyzer-root min-h-[75vh]">
      <SEO
        title={SEO_ANALYZER_META.title}
        exactTitle
        description={SEO_ANALYZER_META.description}
        path="/tools/free-seo-analyzer"
        canonicalUrl={SEO_ANALYZER_CANONICAL_URL}
        image={SEO_ANALYZER_META.image}
        imageAlt={SEO_ANALYZER_META.imageAlt}
        keywords={SEO_ANALYZER_META.keywords}
        schema={seoSchema}
      />

      {/* Hero Section */}
      <section className="relative flex min-h-[calc(100svh-var(--header-height))] flex-col py-2 sm:py-4">
        <div className="container flex flex-1 flex-col">
          {/* Top Breadcrumb */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb">
              <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-xs text-[var(--seo-muted)]">
                <li>
                  <Link to="/" className="font-semibold text-[#e4422d] hover:underline">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>Tools</li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-[var(--seo-text)]">
                  Free Website SEO Analyzer
                </li>
              </ol>
            </nav>
          </div>

          <div className="flex flex-1 flex-col justify-center py-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--seo-text)] sm:text-5xl">
              Free Website SEO Analyzer
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--seo-muted)] sm:text-base">
              Run a free website SEO analysis in seconds with our browser-based On-Page SEO Checker. Audit titles, meta descriptions, headings, images, links, and technical SEO tags with a 100-point score and downloadable PDF report.
            </p>
          </div>

          {/* Input & Method Selector */}
          <div className="mx-auto mt-8 w-full max-w-5xl space-y-4">
            <SEOInput
              method={method}
              loading={loading}
              error={error}
              onMethodChange={handleMethodChange}
              onAnalyzeUrl={handleAnalyzeUrl}
              onAnalyzeFile={handleAnalyzeFile}
              onAnalyzePaste={handleAnalyzePaste}
              onClearError={() => setError(null)}
            />
            <AnalysisMethodSelector
              selectedMethod={method}
              onSelect={handleMethodChange}
              disabled={loading}
            />
          </div>
          </div>
        </div>
      </section>

      {/* Results Dashboard */}
      {(loading || result) && (
        <section ref={resultsRef} className="pb-14 pt-2" aria-label="SEO analysis results">
          <div className="container">
            <div className="mx-auto max-w-5xl">
              {loading ? <ResultsSkeleton /> : result ? <SEOResults result={result} /> : null}
            </div>
          </div>
        </section>
      )}

      {/* SEO Educational Content Sections (below the fold so hero stays clean) */}
      <section className="border-t border-black/10 py-14" id="how-to-run-seo-analysis">
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto mb-10 max-w-5xl text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#e4422d]">
                How It Works
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--seo-text)] sm:text-3xl lg:whitespace-nowrap">
                How to Run a Free Website SEO Analysis
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--seo-muted)]">
                Get actionable on-page fixes in three simple steps with our browser-based Free SEO Checker.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {SEO_ANALYZER_STEPS.map((item) => (
                <article key={item.step} className="seo-card p-5">
                  <span className="inline-block rounded-lg bg-[#e4422d]/12 px-2.5 py-1 font-mono text-xs font-bold text-[#c63522]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[var(--seo-text)]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--seo-muted)]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="border-t border-black/10 py-14"
        style={{ backgroundColor: 'var(--seo-bg-alt)' }}
        id="on-page-seo-checklist"
      >
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto mb-10 max-w-5xl text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#e4422d]">
                7-Point Audit Rubric
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--seo-text)] sm:text-3xl lg:whitespace-nowrap">
                What Our On-Page SEO Checker Audits
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--seo-muted)]">
                Every score in this Website SEO Audit Tool maps directly to verified HTML checks across seven core categories totaling 100 points.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {SEO_ANALYZER_CHECKS.map((item) => (
                <article key={item.title} className="seo-card p-4">
                  <h3 className="text-sm font-bold text-[var(--seo-text)]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--seo-muted)]">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-black/10 py-14" id="who-uses-seo-audit-tool">
        <div className="container">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto mb-10 max-w-5xl text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#e4422d]">
                Built for Clarity
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--seo-text)] sm:text-3xl lg:whitespace-nowrap">
                Why Use This Website SEO Audit Tool?
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--seo-muted)]">
                Designed by VJ Enterprises Digital Solutions for transparent, privacy-first on-page auditing.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {SEO_ANALYZER_USE_CASES.map((item) => (
                <article key={item.title} className="seo-card p-5">
                  <h3 className="text-base font-bold text-[var(--seo-text)]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--seo-muted)]">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Educational Guide Cross-Link Section */}
      <section
        className="border-t border-black/10 py-12"
        style={{ backgroundColor: 'var(--seo-bg)' }}
        id="seo-vs-google-ads-guide"
      >
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="seo-card flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-[#e4422d]">
                  Strategy Guide
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-[var(--seo-text)] sm:text-2xl">
                  SEO vs Google Ads: Which Should You Choose?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--seo-muted)]">
                  Not sure whether your business should invest in SEO or Google Ads? Explore our detailed comparison to understand which strategy suits your business goals.
                </p>
              </div>
              <Link
                to="/blog/seo-vs-google-ads-small-business/"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#e4422d] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#c63522]"
              >
                Read SEO vs Google Ads Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        className="border-t border-black/10 py-14"
        style={{ backgroundColor: 'var(--seo-bg-alt)' }}
        id="seo-analyzer-faq"
      >
        <div className="container">
          <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e4422d]">
              FAQ
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[var(--seo-text)] sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-[var(--seo-muted)]">
              How our browser-only SEO analysis works, why CORS exists, and what our score actually measures.
            </p>
          </div>

          <div className="faq-list">
            {SEO_ANALYZER_FAQS.map((item, idx) => (
              <details key={item.question} className="faq-item" open={openFaqIndex === idx}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenFaqIndex((prev) => (prev === idx ? -1 : idx));
                  }}
                >
                  {item.question}
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[var(--seo-muted)]">
            <Link to="/services" className="text-[#e4422d] hover:underline">
              Technical &amp; On-Page SEO Services →
            </Link>
            <Link to="/tools/whois-lookup" className="text-[#e4422d] hover:underline">
              Free WHOIS Lookup Tool →
            </Link>
            <Link to="/blog" className="text-[#e4422d] hover:underline">
              SEO &amp; Growth Blog →
            </Link>
            <Link to="/contact" className="text-[#e4422d] hover:underline">
              Get Free SEO Consultation →
            </Link>
          </div>
          </div>
        </div>
      </section>
    </div>
  );
}
