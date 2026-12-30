import type {
  CategoryId,
  CategoryScore,
  RawHtmlAnalysis,
  ScoreBand,
  SeoIssue,
  SeoScoreResult,
} from '../types/seo';

export const CATEGORY_MAX_SCORES: Record<CategoryId, number> = {
  title: 15,
  metaDescription: 10,
  headings: 15,
  images: 10,
  links: 10,
  technical: 25,
  content: 15,
};

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  title: 'Title Optimization',
  metaDescription: 'Meta Description',
  headings: 'Heading Structure',
  images: 'Image Accessibility',
  links: 'Links',
  technical: 'Technical SEO',
  content: 'Content Structure',
};

export function getScoreBand(percentage: number): ScoreBand {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 75) return 'Good';
  if (percentage >= 50) return 'Needs Improvement';
  return 'Poor';
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, Math.round(value)));
}

function scoreTitle(a: RawHtmlAnalysis): number {
  const { title } = a;
  if (!title.exists || title.isEmpty) return 0;

  let pts = 8; // Exists and non-empty
  if (title.length >= 30 && title.length <= 60) pts += 5;
  else if (title.length >= 20 && title.length <= 70) pts += 3;
  else pts += 1;

  if (!title.hasDuplicates) pts += 1;
  if (title.outsideHeadCount === 0) pts += 1;

  return clamp(pts, CATEGORY_MAX_SCORES.title);
}

function scoreMetaDescription(a: RawHtmlAnalysis): number {
  const { metaDescription } = a;
  if (!metaDescription.exists || metaDescription.isEmpty) return 0;

  let pts = 5; // Exists and non-empty
  if (metaDescription.length >= 120 && metaDescription.length <= 160) pts += 4;
  else if (metaDescription.length >= 70 && metaDescription.length <= 180) pts += 2.5;
  else pts += 1;

  if (!metaDescription.hasMultiple) pts += 1;

  return clamp(pts, CATEGORY_MAX_SCORES.metaDescription);
}

function scoreHeadings(a: RawHtmlAnalysis): number {
  const { headings } = a;
  if (headings.totalHeadings === 0) return 0;

  let pts = 0;
  // H1 quality (max 7)
  if (headings.h1Count === 1) pts += 7;
  else if (headings.h1Count > 1) pts += 3;

  // Subheading presence (max 3)
  if (headings.h2Count > 0) pts += 2;
  if (headings.h3Count > 0 || headings.h2Count >= 2) pts += 1;

  // Clean hierarchy (max 3)
  if (headings.hierarchyIssues.length === 0) pts += 3;
  else if (headings.hierarchyIssues.length === 1) pts += 1.5;

  // No empty headings (max 2)
  if (headings.emptyHeadingCount === 0) pts += 2;

  return clamp(pts, CATEGORY_MAX_SCORES.headings);
}

function scoreImages(a: RawHtmlAnalysis): number {
  const { images } = a;
  if (images.total === 0) {
    // No images present — neutral full pass for accessibility compliance
    return CATEGORY_MAX_SCORES.images;
  }

  let pts = 0;
  const nonDecorativeEmpty = images.emptyAltCount - images.decorativeEmptyAltCount;
  const altIssueCount = images.missingAltCount + nonDecorativeEmpty;
  const altComplianceRatio = Math.max(0, (images.total - altIssueCount) / images.total);

  // Alt attribute presence & non-empty (max 5)
  pts += altComplianceRatio * 5;

  // Descriptive alt text quality (max 3)
  const expectedDescriptive = Math.max(1, images.total - images.decorativeEmptyAltCount);
  const descriptiveRatio = Math.min(1, images.descriptiveAltCount / expectedDescriptive);
  pts += descriptiveRatio * 3;

  // Lazy-loading adoption (max 2)
  if (images.total === 1) {
    // Single hero image may legitimately skip lazy loading
    pts += 2;
  } else {
    const lazyRatio = images.lazyLoadedCount / images.total;
    if (lazyRatio >= 0.5) pts += 2;
    else if (images.lazyLoadedCount > 0) pts += 1;
  }

  return clamp(pts, CATEGORY_MAX_SCORES.images);
}

function scoreLinks(a: RawHtmlAnalysis): number {
  const { links } = a;
  if (links.total === 0) return 5; // Neutral score when page has no anchor tags

  let pts = 10;
  if (links.missingHrefCount > 0) pts -= Math.min(3, links.missingHrefCount);
  if (links.malformedCount > 0) pts -= Math.min(3, links.malformedCount * 1.5);
  if (links.emptyAnchorTextCount > 0) pts -= Math.min(2.5, links.emptyAnchorTextCount * 0.75);
  if (links.unsafeBlankCount > 0) pts -= Math.min(1.5, links.unsafeBlankCount * 0.5);

  // Small bonus incentive for having internal navigation links
  if (links.internalCount === 0 && pts > 8) pts -= 1;

  return clamp(pts, CATEGORY_MAX_SCORES.links);
}

function scoreTechnical(a: RawHtmlAnalysis): number {
  const { technical } = a;
  let pts = 0;

  // Canonical (4 pts)
  if (technical.canonical.exists && technical.canonical.isValid) {
    pts += technical.canonical.count === 1 ? 4 : 2.5;
  }

  // Meta robots (3 pts) — indexable by default earns full points; noindex penalized
  if (technical.robots.isNoindex) {
    pts += 0;
  } else if (technical.robots.exists) {
    pts += 3;
  } else {
    pts += 2; // Implicitly indexable, explicit tag optional
  }

  // Viewport (4 pts)
  if (technical.viewport.exists && technical.viewport.hasDeviceWidth) {
    pts += technical.viewport.disablesZoom ? 2.5 : 4;
  } else if (technical.viewport.exists) {
    pts += 1.5;
  }

  // HTML lang (3 pts)
  if (technical.htmlLang.exists && technical.htmlLang.isValidFormat) pts += 3;
  else if (technical.htmlLang.exists) pts += 1.5;

  // Charset (1 pt)
  if (technical.charset.exists) pts += 1;

  // Open Graph (4 pts)
  const ogCorePresent = 5 - technical.openGraph.missingCore.length;
  pts += (ogCorePresent / 5) * 4;

  // Twitter Card (3 pts)
  const twCorePresent = 4 - technical.twitterCard.missingCore.length;
  pts += (twCorePresent / 4) * 3;

  // Structured data JSON-LD (3 pts)
  if (technical.structuredData.validJsonLdCount > 0 && technical.structuredData.invalidJsonLdCount === 0) {
    pts += 3;
  } else if (technical.structuredData.validJsonLdCount > 0) {
    pts += 1.5;
  }

  return clamp(pts, CATEGORY_MAX_SCORES.technical);
}

function scoreContent(a: RawHtmlAnalysis): number {
  const { content } = a;
  if (content.wordCount === 0) return 0;

  let pts = 0;

  // Word count depth (max 6)
  if (content.wordCount >= 300) pts += 6;
  else if (content.wordCount >= 150) pts += 4;
  else if (content.wordCount >= 50) pts += 2;
  else pts += 1;

  // Main heading present (max 4)
  if (content.hasMainHeading) pts += 4;

  // Paragraph structure (max 2)
  if (content.paragraphCount >= 3) pts += 2;
  else if (content.paragraphCount >= 1) pts += 1;

  // Semantic HTML landmarks (max 3)
  if (content.hasMainLandmark) pts += 1.5;
  if (content.semanticLandmarksFound.length >= 3) pts += 1.5;
  else if (content.semanticLandmarksFound.length >= 2) pts += 1;

  return clamp(pts, CATEGORY_MAX_SCORES.content);
}

/**
 * Computes a transparent 100-point estimated on-page SEO score strictly from
 * verified HTML analysis findings and categorized issues.
 */
export function calculateSeoScore(
  analysis: RawHtmlAnalysis,
  issues: SeoIssue[]
): SeoScoreResult {
  const rawScores: Record<CategoryId, number> = {
    title: scoreTitle(analysis),
    metaDescription: scoreMetaDescription(analysis),
    headings: scoreHeadings(analysis),
    images: scoreImages(analysis),
    links: scoreLinks(analysis),
    technical: scoreTechnical(analysis),
    content: scoreContent(analysis),
  };

  const categoryOrder: CategoryId[] = [
    'title',
    'metaDescription',
    'headings',
    'images',
    'links',
    'technical',
    'content',
  ];

  const categories: CategoryScore[] = categoryOrder.map((id) => {
    const score = rawScores[id];
    const maxScore = CATEGORY_MAX_SCORES[id];
    const percentage = Math.round((score / maxScore) * 100);
    const catIssues = issues.filter((issue) => issue.category === id);

    return {
      id,
      label: CATEGORY_LABELS[id],
      score,
      maxScore,
      percentage,
      band: getScoreBand(percentage),
      passedCount: catIssues.filter((i) => i.severity === 'Passed').length,
      warningCount: catIssues.filter((i) => i.severity === 'Warning').length,
      criticalCount: catIssues.filter((i) => i.severity === 'Critical').length,
      opportunityCount: catIssues.filter((i) => i.severity === 'Opportunity').length,
    };
  });

  const totalScore = categories.reduce((sum, cat) => sum + cat.score, 0);
  const passed = issues.filter((i) => i.severity === 'Passed').length;
  const warnings = issues.filter((i) => i.severity === 'Warning').length;
  const critical = issues.filter((i) => i.severity === 'Critical').length;
  const opportunities = issues.filter((i) => i.severity === 'Opportunity').length;

  return {
    totalScore,
    maxScore: 100,
    band: getScoreBand(totalScore),
    categories,
    counts: {
      passed,
      warnings,
      critical,
      opportunities,
      failed: critical,
    },
  };
}
