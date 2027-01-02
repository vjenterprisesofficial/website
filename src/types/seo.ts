export type AnalysisMethod = 'url' | 'file' | 'paste' | 'same-origin';

export type Severity = 'Critical' | 'Warning' | 'Opportunity' | 'Passed';

export type CategoryId =
  | 'title'
  | 'metaDescription'
  | 'headings'
  | 'images'
  | 'links'
  | 'technical'
  | 'content';

export type ScoreBand = 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';

export interface AnalysisSource {
  method: AnalysisMethod;
  label: string;
  url?: string;
  fileName?: string;
  fetchedAt: string;
  htmlByteSize: number;
  isSameOrigin?: boolean;
  assumedBaseOrigin?: string;
}

export interface TitleAnalysis {
  exists: boolean;
  count: number;
  outsideHeadCount: number;
  primaryTitle: string;
  length: number;
  isEmpty: boolean;
  hasDuplicates: boolean;
  allTitles: string[];
}

export interface MetaDescriptionAnalysis {
  exists: boolean;
  count: number;
  primaryDescription: string;
  length: number;
  isEmpty: boolean;
  hasMultiple: boolean;
  allDescriptions: string[];
}

export interface HeadingItem {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  isEmpty: boolean;
  skippedFrom?: number;
}

export interface HeadingAnalysis {
  counts: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  totalHeadings: number;
  h1Count: number;
  h2Count: number;
  h3Count: number;
  hasH1: boolean;
  hasMultipleH1: boolean;
  startsWithNonH1: boolean;
  emptyHeadingCount: number;
  hierarchyIssues: string[];
  headings: HeadingItem[];
}

export type ImageSeoStatus =
  | 'missing-alt'
  | 'empty-alt'
  | 'short-alt'
  | 'generic-alt'
  | 'descriptive';

export interface ImageItem {
  src: string;
  hasAlt: boolean;
  alt: string | null;
  isAltEmpty: boolean;
  isDecorative: boolean;
  isDescriptive: boolean;
  hasLazyLoading: boolean;
  loadingAttr: string | null;
  hasDimensions: boolean;
  status: ImageSeoStatus;
}

export interface ImageAnalysis {
  total: number;
  missingAltCount: number;
  emptyAltCount: number;
  decorativeEmptyAltCount: number;
  shortOrGenericAltCount: number;
  descriptiveAltCount: number;
  lazyLoadedCount: number;
  withoutLazyLoadingCount: number;
  images: ImageItem[];
}

export type LinkType =
  | 'internal'
  | 'external'
  | 'anchor'
  | 'mailto'
  | 'tel'
  | 'javascript'
  | 'missing-href'
  | 'malformed';

export interface LinkItem {
  href: string | null;
  text: string;
  accessibleName: string;
  type: LinkType;
  hasEmptyText: boolean;
  isMalformed: boolean;
  isNofollow: boolean;
  opensNewTab: boolean;
  hasNoopener: boolean;
  rel: string | null;
  target: string | null;
}

export interface LinkAnalysis {
  total: number;
  internalCount: number;
  externalCount: number;
  anchorCount: number;
  mailtoCount: number;
  telCount: number;
  emptyAnchorTextCount: number;
  missingHrefCount: number;
  malformedCount: number;
  javascriptHrefCount: number;
  nofollowCount: number;
  unsafeBlankCount: number;
  classificationNote: string | null;
  links: LinkItem[];
}

export interface TechnicalAnalysis {
  canonical: {
    exists: boolean;
    count: number;
    href: string | null;
    isValid: boolean;
    isRelative: boolean;
    allValues: string[];
  };
  robots: {
    exists: boolean;
    count: number;
    content: string | null;
    isNoindex: boolean;
    isNofollow: boolean;
  };
  viewport: {
    exists: boolean;
    count: number;
    content: string | null;
    hasDeviceWidth: boolean;
    disablesZoom: boolean;
  };
  htmlLang: {
    exists: boolean;
    value: string | null;
    isValidFormat: boolean;
  };
  charset: {
    exists: boolean;
    value: string | null;
  };
  favicon: {
    exists: boolean;
    href: string | null;
  };
  openGraph: {
    tags: Record<string, string>;
    count: number;
    hasTitle: boolean;
    hasDescription: boolean;
    hasImage: boolean;
    hasUrl: boolean;
    hasType: boolean;
    missingCore: string[];
  };
  twitterCard: {
    tags: Record<string, string>;
    count: number;
    hasCard: boolean;
    hasTitle: boolean;
    hasDescription: boolean;
    hasImage: boolean;
    missingCore: string[];
  };
  structuredData: {
    count: number;
    validJsonLdCount: number;
    invalidJsonLdCount: number;
    types: string[];
    parseErrors: string[];
  };
}

export interface ContentAnalysis {
  wordCount: number;
  characterCount: number;
  paragraphCount: number;
  sentenceCount: number;
  hasMainHeading: boolean;
  mainHeadingText: string | null;
  hasMainLandmark: boolean;
  hasHeaderLandmark: boolean;
  hasNavLandmark: boolean;
  hasFooterLandmark: boolean;
  hasArticleElement: boolean;
  semanticLandmarksFound: string[];
  textToHtmlRatio: number;
  averageWordsPerSentence: number;
  sampleText: string;
}

export interface RawHtmlAnalysis {
  title: TitleAnalysis;
  metaDescription: MetaDescriptionAnalysis;
  headings: HeadingAnalysis;
  images: ImageAnalysis;
  links: LinkAnalysis;
  technical: TechnicalAnalysis;
  content: ContentAnalysis;
}

export interface SeoIssue {
  id: string;
  category: CategoryId;
  title: string;
  severity: Severity;
  explanation: string;
  whyItMatters: string;
  recommendation: string;
  exampleCode?: string;
  affectedItems?: string[];
}

export interface CategoryScore {
  id: CategoryId;
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
  band: ScoreBand;
  passedCount: number;
  warningCount: number;
  criticalCount: number;
  opportunityCount: number;
}

export interface SeoScoreResult {
  totalScore: number;
  maxScore: 100;
  band: ScoreBand;
  categories: CategoryScore[];
  counts: {
    passed: number;
    warnings: number;
    critical: number;
    opportunities: number;
    failed: number;
  };
}

export interface SeoAnalysisResult {
  source: AnalysisSource;
  rawAnalysis: RawHtmlAnalysis;
  score: SeoScoreResult;
  issues: SeoIssue[];
  limitations: string[];
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl: string | null;
  origin: string | null;
  hostname: string | null;
  isSameOrigin: boolean;
  error: string | null;
}

export interface HtmlFetchResult {
  ok: boolean;
  html?: string;
  finalUrl?: string;
  contentType?: string;
  errorType?: 'validation' | 'cors' | 'blocked' | 'network' | 'http' | 'not-html' | 'empty' | 'timeout' | 'aborted';
  statusCode?: number;
  message?: string;
  isSameOrigin?: boolean;
}
