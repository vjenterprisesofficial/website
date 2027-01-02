import type {
  AnalysisSource,
  ContentAnalysis,
  HeadingAnalysis,
  HeadingItem,
  ImageAnalysis,
  ImageItem,
  ImageSeoStatus,
  LinkAnalysis,
  LinkItem,
  LinkType,
  MetaDescriptionAnalysis,
  RawHtmlAnalysis,
  SeoAnalysisResult,
  TechnicalAnalysis,
  TitleAnalysis,
} from '../types/seo';
import { extractVisibleText, parseHtmlSafely } from '../utils/htmlParser';
import { safeParseHttpUrl } from '../utils/urlValidator';
import { calculateSeoScore } from './seoScoring';
import { generateRecommendations } from './recommendations';

const GENERIC_ALT_PATTERN =
  /^(image|img|photo|picture|pic|banner|logo|icon|graphic|screenshot|untitled|dsc_?\d+|img_?\d+|\d+)(?:\.(png|jpe?g|webp|gif|svg|avif))?$/i;

const BCP47_LANG_PATTERN = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

function getMetaByName(doc: Document, targetName: string): HTMLMetaElement[] {
  const lower = targetName.toLowerCase();
  return Array.from(doc.querySelectorAll('meta[name]')).filter(
    (el): el is HTMLMetaElement => (el.getAttribute('name') ?? '').trim().toLowerCase() === lower
  );
}

function getLinkByRel(doc: Document, targetRel: string): HTMLLinkElement[] {
  const lower = targetRel.toLowerCase();
  return Array.from(doc.querySelectorAll('link[rel]')).filter((el): el is HTMLLinkElement => {
    const tokens = (el.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    return tokens.includes(lower);
  });
}

function analyzeTitle(doc: Document): TitleAnalysis {
  const headTitles = Array.from(doc.head ? doc.head.querySelectorAll('title') : []);
  const allTitlesNodes = Array.from(doc.querySelectorAll('title'));
  const outsideHeadCount = allTitlesNodes.filter((t) => !doc.head || !doc.head.contains(t)).length;

  const targetNodes = headTitles.length > 0 ? headTitles : allTitlesNodes;
  const allTitles = targetNodes.map((node) => (node.textContent ?? '').replace(/\s+/g, ' ').trim());
  const primaryTitle = allTitles[0] ?? '';

  return {
    exists: targetNodes.length > 0,
    count: allTitlesNodes.length,
    outsideHeadCount,
    primaryTitle,
    length: primaryTitle.length,
    isEmpty: targetNodes.length > 0 && primaryTitle.length === 0,
    hasDuplicates: allTitlesNodes.length > 1,
    allTitles,
  };
}

function analyzeMetaDescription(doc: Document): MetaDescriptionAnalysis {
  const metas = getMetaByName(doc, 'description');
  const allDescriptions = metas.map((meta) => (meta.getAttribute('content') ?? '').replace(/\s+/g, ' ').trim());
  const primaryDescription = allDescriptions[0] ?? '';

  return {
    exists: metas.length > 0,
    count: metas.length,
    primaryDescription,
    length: primaryDescription.length,
    isEmpty: metas.length > 0 && primaryDescription.length === 0,
    hasMultiple: metas.length > 1,
    allDescriptions,
  };
}

function analyzeHeadings(doc: Document): HeadingAnalysis {
  const nodes = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const counts: Record<1 | 2 | 3 | 4 | 5 | 6, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const headings: HeadingItem[] = [];
  const hierarchyIssues: string[] = [];

  let prevLevel = 0;
  let emptyHeadingCount = 0;

  for (const node of nodes) {
    const level = Number(node.tagName.substring(1)) as 1 | 2 | 3 | 4 | 5 | 6;
    counts[level] += 1;

    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    const isEmpty = text.length === 0;
    if (isEmpty) emptyHeadingCount += 1;

    let skippedFrom: number | undefined;
    if (prevLevel > 0 && level > prevLevel + 1) {
      skippedFrom = prevLevel;
      const snippet = text ? ` ("${text.slice(0, 48)}${text.length > 48 ? '…' : ''}")` : '';
      hierarchyIssues.push(`Heading jumps from H${prevLevel} directly to H${level}${snippet}.`);
    }

    headings.push({ level, text, isEmpty, skippedFrom });
    prevLevel = level;
  }

  const startsWithNonH1 = headings.length > 0 && headings[0].level !== 1;
  if (startsWithNonH1 && counts[1] > 0) {
    hierarchyIssues.unshift(
      `The first heading in DOM order is H${headings[0].level} instead of H1.`
    );
  }

  return {
    counts,
    totalHeadings: headings.length,
    h1Count: counts[1],
    h2Count: counts[2],
    h3Count: counts[3],
    hasH1: counts[1] > 0,
    hasMultipleH1: counts[1] > 1,
    startsWithNonH1,
    emptyHeadingCount,
    hierarchyIssues,
    headings,
  };
}

function analyzeImages(doc: Document): ImageAnalysis {
  const nodes = Array.from(doc.querySelectorAll('img'));
  const images: ImageItem[] = [];

  let missingAltCount = 0;
  let emptyAltCount = 0;
  let decorativeEmptyAltCount = 0;
  let shortOrGenericAltCount = 0;
  let descriptiveAltCount = 0;
  let lazyLoadedCount = 0;
  let withoutLazyLoadingCount = 0;

  for (const img of nodes) {
    const rawSrc = (img.getAttribute('src') ?? img.getAttribute('data-src') ?? '').trim();
    const src = rawSrc || '(missing src attribute)';
    const hasAlt = img.hasAttribute('alt');
    const altAttr = hasAlt ? (img.getAttribute('alt') ?? '').trim() : null;
    const isAltEmpty = hasAlt && (altAttr ?? '').length === 0;
    const role = (img.getAttribute('role') ?? '').trim().toLowerCase();
    const ariaHidden = (img.getAttribute('aria-hidden') ?? '').trim().toLowerCase() === 'true';
    const isDecorative = role === 'presentation' || role === 'none' || ariaHidden;

    const loadingAttr = img.getAttribute('loading')?.trim().toLowerCase() ?? null;
    const hasLazyLoading = loadingAttr === 'lazy';
    const hasDimensions =
      img.hasAttribute('width') && img.hasAttribute('height');

    if (hasLazyLoading) lazyLoadedCount += 1;
    else withoutLazyLoadingCount += 1;

    let status: ImageSeoStatus;
    let isDescriptive = false;

    if (!hasAlt) {
      status = 'missing-alt';
      missingAltCount += 1;
    } else if (isAltEmpty) {
      status = 'empty-alt';
      emptyAltCount += 1;
      if (isDecorative) decorativeEmptyAltCount += 1;
    } else if (GENERIC_ALT_PATTERN.test(altAttr!)) {
      status = 'generic-alt';
      shortOrGenericAltCount += 1;
    } else if (altAttr!.length < 4) {
      status = 'short-alt';
      shortOrGenericAltCount += 1;
    } else {
      status = 'descriptive';
      isDescriptive = true;
      descriptiveAltCount += 1;
    }

    images.push({
      src,
      hasAlt,
      alt: altAttr,
      isAltEmpty,
      isDecorative,
      isDescriptive,
      hasLazyLoading,
      loadingAttr,
      hasDimensions,
      status,
    });
  }

  return {
    total: images.length,
    missingAltCount,
    emptyAltCount,
    decorativeEmptyAltCount,
    shortOrGenericAltCount,
    descriptiveAltCount,
    lazyLoadedCount,
    withoutLazyLoadingCount,
    images,
  };
}

function getLinkAccessibleName(anchor: HTMLAnchorElement): string {
  const visible = (anchor.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (visible) return visible;

  const ariaLabel = (anchor.getAttribute('aria-label') ?? '').trim();
  if (ariaLabel) return `[aria-label: ${ariaLabel}]`;

  const imgAlt = anchor.querySelector('img[alt]')?.getAttribute('alt')?.trim();
  if (imgAlt) return `[image alt: ${imgAlt}]`;

  const title = (anchor.getAttribute('title') ?? '').trim();
  if (title) return `[title: ${title}]`;

  return '';
}

function analyzeLinks(
  doc: Document,
  referenceOrigin: string | null,
  originSourceNote: string | null
): LinkAnalysis {
  const nodes = Array.from(doc.querySelectorAll('a'));
  const links: LinkItem[] = [];

  let internalCount = 0;
  let externalCount = 0;
  let anchorCount = 0;
  let mailtoCount = 0;
  let telCount = 0;
  let emptyAnchorTextCount = 0;
  let missingHrefCount = 0;
  let malformedCount = 0;
  let javascriptHrefCount = 0;
  let nofollowCount = 0;
  let unsafeBlankCount = 0;

  for (const anchor of nodes) {
    const hasHrefAttr = anchor.hasAttribute('href');
    const rawHref = hasHrefAttr ? (anchor.getAttribute('href') ?? '').trim() : null;
    const text = (anchor.textContent ?? '').replace(/\s+/g, ' ').trim();
    const accessibleName = getLinkAccessibleName(anchor);
    const hasEmptyText = accessibleName.length === 0;
    const rel = anchor.getAttribute('rel')?.trim() ?? null;
    const relTokens = (rel ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const target = anchor.getAttribute('target')?.trim() ?? null;
    const isNofollow = relTokens.includes('nofollow');
    const opensNewTab = (target ?? '').toLowerCase() === '_blank';
    const hasNoopener = relTokens.includes('noopener') || relTokens.includes('noreferrer');

    if (isNofollow) nofollowCount += 1;
    if (opensNewTab && !hasNoopener) unsafeBlankCount += 1;
    if (hasEmptyText) emptyAnchorTextCount += 1;

    let type: LinkType = 'internal';
    let isMalformed = false;

    if (!hasHrefAttr || !rawHref) {
      type = 'missing-href';
      missingHrefCount += 1;
    } else if (/^javascript:/i.test(rawHref)) {
      type = 'javascript';
      javascriptHrefCount += 1;
      isMalformed = true;
      malformedCount += 1;
    } else if (/^mailto:/i.test(rawHref)) {
      type = 'mailto';
      mailtoCount += 1;
    } else if (/^tel:/i.test(rawHref)) {
      type = 'tel';
      telCount += 1;
    } else if (rawHref.startsWith('#')) {
      type = 'anchor';
      anchorCount += 1;
    } else if (/\s/.test(rawHref) || /^https?:\/\/$/i.test(rawHref) || rawHref.includes(':////')) {
      type = 'malformed';
      isMalformed = true;
      malformedCount += 1;
    } else if (/^https?:\/\//i.test(rawHref) || rawHref.startsWith('//')) {
      const candidate = rawHref.startsWith('//') ? `https:${rawHref}` : rawHref;
      const parsed = safeParseHttpUrl(candidate);
      if (!parsed || !parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
        type = 'malformed';
        isMalformed = true;
        malformedCount += 1;
      } else if (referenceOrigin && parsed.origin === referenceOrigin) {
        type = 'internal';
        internalCount += 1;
      } else {
        type = 'external';
        externalCount += 1;
      }
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(rawHref)) {
      // Unknown scheme such as data:, vbscript:, htp:, etc.
      type = 'malformed';
      isMalformed = true;
      malformedCount += 1;
    } else {
      // Relative path
      try {
        new URL(rawHref, referenceOrigin ?? 'https://example.invalid');
        type = 'internal';
        internalCount += 1;
      } catch {
        type = 'malformed';
        isMalformed = true;
        malformedCount += 1;
      }
    }

    links.push({
      href: rawHref,
      text,
      accessibleName,
      type,
      hasEmptyText,
      isMalformed,
      isNofollow,
      opensNewTab,
      hasNoopener,
      rel,
      target,
    });
  }

  return {
    total: links.length,
    internalCount,
    externalCount,
    anchorCount,
    mailtoCount,
    telCount,
    emptyAnchorTextCount,
    missingHrefCount,
    malformedCount,
    javascriptHrefCount,
    nofollowCount,
    unsafeBlankCount,
    classificationNote: originSourceNote,
    links,
  };
}

function collectJsonLdTypes(data: unknown, out: Set<string>): void {
  if (!data || typeof data !== 'object') return;
  if (Array.isArray(data)) {
    data.forEach((item) => collectJsonLdTypes(item, out));
    return;
  }
  const record = data as Record<string, unknown>;
  const rawType = record['@type'];
  if (typeof rawType === 'string' && rawType.trim()) {
    out.add(rawType.trim());
  } else if (Array.isArray(rawType)) {
    rawType.forEach((t) => {
      if (typeof t === 'string' && t.trim()) out.add(t.trim());
    });
  }
  if (Array.isArray(record['@graph'])) {
    record['@graph'].forEach((item) => collectJsonLdTypes(item, out));
  }
}

function analyzeTechnical(doc: Document): TechnicalAnalysis {
  // Canonical
  const canonicalNodes = getLinkByRel(doc, 'canonical');
  const allCanonicals = canonicalNodes.map((el) => (el.getAttribute('href') ?? '').trim());
  const canonicalHref = allCanonicals[0] || null;
  const canonicalIsRelative = Boolean(
    canonicalHref && !/^https?:\/\//i.test(canonicalHref) && !canonicalHref.startsWith('//')
  );
  const canonicalIsValid = Boolean(
    canonicalHref &&
      (canonicalIsRelative
        ? !/\s/.test(canonicalHref)
        : safeParseHttpUrl(canonicalHref.startsWith('//') ? `https:${canonicalHref}` : canonicalHref) !== null)
  );

  // Robots meta
  const robotsMetas = getMetaByName(doc, 'robots');
  const robotsContent = robotsMetas
    .map((m) => (m.getAttribute('content') ?? '').trim())
    .filter(Boolean)
    .join(', ') || null;
  const robotsLower = (robotsContent ?? '').toLowerCase();

  // Viewport
  const viewportMetas = getMetaByName(doc, 'viewport');
  const viewportContent = (viewportMetas[0]?.getAttribute('content') ?? '').trim() || null;
  const vpLower = (viewportContent ?? '').toLowerCase();

  // HTML lang
  const rawLang = (doc.documentElement?.getAttribute('lang') ?? '').trim();

  // Charset
  const charsetEl = doc.querySelector('meta[charset]');
  const charsetVal = charsetEl?.getAttribute('charset')?.trim() ?? null;
  const httpEquivCt = Array.from(doc.querySelectorAll('meta[http-equiv]')).find(
    (el) => (el.getAttribute('http-equiv') ?? '').toLowerCase() === 'content-type'
  );
  const fallbackCharsetMatch = httpEquivCt?.getAttribute('content')?.match(/charset=([^;\s]+)/i);
  const finalCharset = charsetVal || fallbackCharsetMatch?.[1] || null;

  // Favicon
  const faviconEl = Array.from(doc.querySelectorAll('link[rel]')).find((el) =>
    (el.getAttribute('rel') ?? '').toLowerCase().includes('icon')
  );

  // Open Graph
  const ogTags: Record<string, string> = {};
  doc.querySelectorAll('meta[property]').forEach((el) => {
    const prop = (el.getAttribute('property') ?? '').trim().toLowerCase();
    const content = (el.getAttribute('content') ?? '').trim();
    if (prop.startsWith('og:') && content && !(prop in ogTags)) {
      ogTags[prop] = content;
    }
  });
  const ogCore = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'];
  const ogMissing = ogCore.filter((k) => !ogTags[k]);

  // Twitter Card
  const twitterTags: Record<string, string> = {};
  doc.querySelectorAll('meta[name], meta[property]').forEach((el) => {
    const key = ((el.getAttribute('name') || el.getAttribute('property')) ?? '').trim().toLowerCase();
    const content = (el.getAttribute('content') ?? '').trim();
    if (key.startsWith('twitter:') && content && !(key in twitterTags)) {
      twitterTags[key] = content;
    }
  });
  const twCore = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'];
  const twMissing = twCore.filter((k) => !twitterTags[k]);

  // Structured data (JSON-LD)
  const ldNodes = Array.from(doc.querySelectorAll('script[type]')).filter(
    (el) => (el.getAttribute('type') ?? '').trim().toLowerCase() === 'application/ld+json'
  );
  let validJsonLdCount = 0;
  let invalidJsonLdCount = 0;
  const typeSet = new Set<string>();
  const parseErrors: string[] = [];

  ldNodes.forEach((script, idx) => {
    const raw = (script.textContent ?? '').trim();
    if (!raw) {
      invalidJsonLdCount += 1;
      parseErrors.push(`JSON-LD script #${idx + 1} is empty.`);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      validJsonLdCount += 1;
      collectJsonLdTypes(parsed, typeSet);
    } catch (err) {
      invalidJsonLdCount += 1;
      const reason = err instanceof Error ? err.message : 'Invalid JSON syntax';
      parseErrors.push(`JSON-LD script #${idx + 1}: ${reason}`);
    }
  });

  return {
    canonical: {
      exists: canonicalNodes.length > 0,
      count: canonicalNodes.length,
      href: canonicalHref,
      isValid: canonicalIsValid,
      isRelative: canonicalIsRelative,
      allValues: allCanonicals,
    },
    robots: {
      exists: robotsMetas.length > 0,
      count: robotsMetas.length,
      content: robotsContent,
      isNoindex: /\bnoindex\b/.test(robotsLower),
      isNofollow: /\bnofollow\b/.test(robotsLower),
    },
    viewport: {
      exists: viewportMetas.length > 0,
      count: viewportMetas.length,
      content: viewportContent,
      hasDeviceWidth: /width\s*=\s*device-width/.test(vpLower),
      disablesZoom:
        /user-scalable\s*=\s*(no|0)\b/.test(vpLower) ||
        /maximum-scale\s*=\s*1(\.0+)?\b/.test(vpLower),
    },
    htmlLang: {
      exists: rawLang.length > 0,
      value: rawLang || null,
      isValidFormat: rawLang.length > 0 && BCP47_LANG_PATTERN.test(rawLang),
    },
    charset: {
      exists: Boolean(finalCharset),
      value: finalCharset,
    },
    favicon: {
      exists: Boolean(faviconEl),
      href: faviconEl?.getAttribute('href')?.trim() ?? null,
    },
    openGraph: {
      tags: ogTags,
      count: Object.keys(ogTags).length,
      hasTitle: Boolean(ogTags['og:title']),
      hasDescription: Boolean(ogTags['og:description']),
      hasImage: Boolean(ogTags['og:image']),
      hasUrl: Boolean(ogTags['og:url']),
      hasType: Boolean(ogTags['og:type']),
      missingCore: ogMissing,
    },
    twitterCard: {
      tags: twitterTags,
      count: Object.keys(twitterTags).length,
      hasCard: Boolean(twitterTags['twitter:card']),
      hasTitle: Boolean(twitterTags['twitter:title']),
      hasDescription: Boolean(twitterTags['twitter:description']),
      hasImage: Boolean(twitterTags['twitter:image']),
      missingCore: twMissing,
    },
    structuredData: {
      count: ldNodes.length,
      validJsonLdCount,
      invalidJsonLdCount,
      types: Array.from(typeSet),
      parseErrors,
    },
  };
}

function analyzeContent(doc: Document, htmlByteSize: number, headings: HeadingAnalysis): ContentAnalysis {
  const visibleText = extractVisibleText(doc);
  const words = visibleText.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  const wordCount = words.length;
  const characterCount = visibleText.length;

  const paragraphs = Array.from(doc.querySelectorAll('p')).filter(
    (p) => (p.textContent ?? '').trim().length > 0
  );

  const sentenceMatches = visibleText
    .split(/[.!?]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);
  const sentenceCount = sentenceMatches.length;

  const hasMainLandmark = Boolean(doc.querySelector('main, [role="main"]'));
  const hasHeaderLandmark = Boolean(doc.querySelector('header, [role="banner"]'));
  const hasNavLandmark = Boolean(doc.querySelector('nav, [role="navigation"]'));
  const hasFooterLandmark = Boolean(doc.querySelector('footer, [role="contentinfo"]'));
  const hasArticleElement = Boolean(doc.querySelector('article'));

  const semanticLandmarksFound: string[] = [];
  if (hasHeaderLandmark) semanticLandmarksFound.push('<header>');
  if (hasNavLandmark) semanticLandmarksFound.push('<nav>');
  if (hasMainLandmark) semanticLandmarksFound.push('<main>');
  if (hasArticleElement) semanticLandmarksFound.push('<article>');
  if (hasFooterLandmark) semanticLandmarksFound.push('<footer>');

  const firstH1 = headings.headings.find((h) => h.level === 1 && !h.isEmpty);
  const ratio = htmlByteSize > 0 ? Math.min(100, Math.round((characterCount / htmlByteSize) * 1000) / 10) : 0;
  const avgWords = sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;
  const sampleText = visibleText.slice(0, 420) + (visibleText.length > 420 ? '…' : '');

  return {
    wordCount,
    characterCount,
    paragraphCount: paragraphs.length,
    sentenceCount,
    hasMainHeading: headings.hasH1,
    mainHeadingText: firstH1?.text ?? null,
    hasMainLandmark,
    hasHeaderLandmark,
    hasNavLandmark,
    hasFooterLandmark,
    hasArticleElement,
    semanticLandmarksFound,
    textToHtmlRatio: ratio,
    averageWordsPerSentence: avgWords,
    sampleText,
  };
}

export const ANALYSIS_LIMITATIONS: string[] = [
  'Static HTML analysis only: JavaScript-rendered content (client-side SPAs) is not executed in this browser parser.',
  'External links are NOT HTTP-checked, so this tool never claims whether a link is broken (404/500).',
  'Scores are an estimated on-page SEO score based on available HTML—NOT a Google ranking score.',
  'No keyword rankings, search volume, backlink data, or Core Web Vitals field measurements are included.',
  'Cross-origin websites that block browser CORS requests cannot be fetched directly without violating browser security.',
];

/**
 * Runs the complete browser-side SEO analysis on raw HTML and returns
 * verified findings, transparent scoring, and actionable recommendations.
 */
export function analyzeHtmlString(
  rawHtml: string,
  sourceInput: Omit<AnalysisSource, 'fetchedAt' | 'htmlByteSize'>
): { ok: true; result: SeoAnalysisResult } | { ok: false; error: string } {
  const parsed = parseHtmlSafely(rawHtml);
  if (!parsed.ok || !parsed.doc) {
    return { ok: false, error: parsed.error ?? 'Failed to parse HTML.' };
  }

  const doc = parsed.doc;
  const technical = analyzeTechnical(doc);

  // Determine origin strictly from verified inputs (source URL or valid absolute canonical)
  let referenceOrigin: string | null = null;
  let originNote: string | null = null;

  if (sourceInput.url) {
    const u = safeParseHttpUrl(sourceInput.url);
    if (u) referenceOrigin = u.origin;
  }

  if (!referenceOrigin && technical.canonical.href && !technical.canonical.isRelative) {
    const cu = safeParseHttpUrl(technical.canonical.href);
    if (cu) {
      referenceOrigin = cu.origin;
      originNote = `No source URL was supplied; internal vs. external links were classified using the page's canonical origin (${cu.origin}).`;
    }
  }

  if (!referenceOrigin) {
    originNote =
      'No source URL or absolute canonical tag was available. Relative links are counted as internal, and absolute http(s) links are counted as external.';
  }

  const title = analyzeTitle(doc);
  const metaDescription = analyzeMetaDescription(doc);
  const headings = analyzeHeadings(doc);
  const images = analyzeImages(doc);
  const links = analyzeLinks(doc, referenceOrigin, originNote);
  const content = analyzeContent(doc, parsed.byteSize, headings);

  const rawAnalysis: RawHtmlAnalysis = {
    title,
    metaDescription,
    headings,
    images,
    links,
    technical,
    content,
  };

  const issues = generateRecommendations(rawAnalysis);
  const score = calculateSeoScore(rawAnalysis, issues);

  const source: AnalysisSource = {
    ...sourceInput,
    fetchedAt: new Date().toISOString(),
    htmlByteSize: parsed.byteSize,
    assumedBaseOrigin: referenceOrigin ?? undefined,
  };

  return {
    ok: true,
    result: {
      source,
      rawAnalysis,
      score,
      issues,
      limitations: ANALYSIS_LIMITATIONS,
    },
  };
}
