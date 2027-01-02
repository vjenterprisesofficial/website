import type { RawHtmlAnalysis, SeoIssue } from '../types/seo';

/**
 * Generates strictly verified, actionable SEO recommendations from parsed HTML analysis.
 * Every issue is directly backed by DOM evidence found during analysis.
 */
export function generateRecommendations(analysis: RawHtmlAnalysis): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const { title, metaDescription, headings, images, links, technical, content } = analysis;

  // =========================================================================
  // A. TITLE TAG ANALYSIS
  // =========================================================================
  if (!title.exists) {
    issues.push({
      id: 'title-missing',
      category: 'title',
      title: 'Missing Title Tag',
      severity: 'Critical',
      explanation: 'The analyzed HTML document does not contain a <title> element.',
      whyItMatters:
        'Search engines use the title tag as the primary headline in search results, and browsers display it on tabs and bookmarks.',
      recommendation: 'Add a unique, descriptive <title> tag inside the <head> section (ideally 50–60 characters).',
      exampleCode: '<title>Free Website SEO Analyzer | VJ Enterprises</title>',
    });
  } else if (title.isEmpty) {
    issues.push({
      id: 'title-empty',
      category: 'title',
      title: 'Empty Title Tag',
      severity: 'Critical',
      explanation: 'A <title> element was found, but it contains no text.',
      whyItMatters:
        'An empty title forces search engines to invent a headline from page content and leaves browser tabs unlabeled.',
      recommendation: 'Write a clear, concise title describing the page topic and brand.',
      exampleCode: '<title>Digital Marketing Services | Your Brand</title>',
    });
  } else {
    if (title.length < 30) {
      issues.push({
        id: 'title-short',
        category: 'title',
        title: `Title Tag Is Short (${title.length} characters)`,
        severity: 'Warning',
        explanation: `The detected title tag ("${title.primaryTitle}") is ${title.length} characters long, below the typical 30–60 character sweet spot.`,
        whyItMatters:
          'Very short titles miss opportunities to clearly communicate page relevance and value to searchers.',
        recommendation: 'Expand the title with specific topic context and your brand name while keeping it natural.',
        exampleCode: `<title>${title.primaryTitle} – Complete Guide | Your Brand</title>`,
      });
    } else if (title.length > 60) {
      issues.push({
        id: 'title-long',
        category: 'title',
        title: `Title Tag May Truncate in SERPs (${title.length} characters)`,
        severity: 'Warning',
        explanation: `The detected title tag is ${title.length} characters long, which often exceeds the ~60-character visual display limit in search results.`,
        whyItMatters:
          'Long titles can be cut off with an ellipsis in search snippets, hiding important keywords or your brand.',
        recommendation: 'Trim unnecessary filler words and place primary topic terms near the beginning.',
      });
    } else {
      issues.push({
        id: 'title-good',
        category: 'title',
        title: `Title Tag Length Is Optimal (${title.length} characters)`,
        severity: 'Passed',
        explanation: `A non-empty title tag ("${title.primaryTitle}") was found with an ideal length of ${title.length} characters.`,
        whyItMatters:
          'Concise, descriptive titles display cleanly in search results and clarify page intent for users.',
        recommendation: 'No action needed. Ensure this title remains unique across your website.',
      });
    }
  }

  if (title.hasDuplicates) {
    issues.push({
      id: 'title-duplicate',
      category: 'title',
      title: `Multiple Title Tags Detected (${title.count} found)`,
      severity: 'Warning',
      explanation: `The HTML contains ${title.count} <title> elements. Only one should exist per page.`,
      whyItMatters:
        'Duplicate <title> elements create ambiguity about which headline search engines and browsers should display.',
      recommendation: 'Keep a single authoritative <title> element inside <head> and remove duplicates.',
      affectedItems: title.allTitles.map((t, i) => `Title #${i + 1}: ${t || '(empty)'}`),
    });
  }

  if (title.outsideHeadCount > 0) {
    issues.push({
      id: 'title-outside-head',
      category: 'title',
      title: 'Title Element Found Outside <head>',
      severity: 'Warning',
      explanation: `${title.outsideHeadCount} <title> element(s) were detected outside the document <head> (for example, inside an inline SVG or <body>).`,
      whyItMatters:
        'HTML standards require the document title to live in <head>; stray titles can confuse parsers.',
      recommendation: 'Move the page title inside <head> or confirm stray <title> tags belong only to accessible SVGs.',
    });
  }

  // =========================================================================
  // B. META DESCRIPTION ANALYSIS
  // =========================================================================
  if (!metaDescription.exists) {
    issues.push({
      id: 'meta-desc-missing',
      category: 'metaDescription',
      title: 'Missing Meta Description',
      severity: 'Warning',
      explanation: 'The analyzed HTML does not contain a <meta name="description"> tag.',
      whyItMatters:
        'Meta descriptions frequently appear as the summary snippet beneath your title in search results, influencing click-through rate.',
      recommendation:
        'Write a unique, compelling meta description (120–160 characters) that accurately summarizes the page.',
      exampleCode:
        '<meta name="description" content="Analyze your website\'s on-page SEO for free. Check titles, headings, images, and technical tags with actionable tips." />',
    });
  } else if (metaDescription.isEmpty) {
    issues.push({
      id: 'meta-desc-empty',
      category: 'metaDescription',
      title: 'Empty Meta Description',
      severity: 'Warning',
      explanation: 'A <meta name="description"> tag exists, but its content attribute is empty.',
      whyItMatters:
        'An empty description provides no summary for search engines or link previews.',
      recommendation: 'Populate the content attribute with a clear 120–160 character summary.',
      exampleCode:
        '<meta name="description" content="Write a clear summary of this page value in 120 to 160 characters." />',
    });
  } else if (metaDescription.length < 70) {
    issues.push({
      id: 'meta-desc-short',
      category: 'metaDescription',
      title: `Meta Description Is Short (${metaDescription.length} characters)`,
      severity: 'Opportunity',
      explanation: `The meta description is ${metaDescription.length} characters long, shorter than the recommended 120–160 character range.`,
      whyItMatters:
        'A brief description may fail to explain why a searcher should click your result.',
      recommendation: 'Expand the description with helpful details, core benefits, or a gentle call to action.',
    });
  } else if (metaDescription.length > 160) {
    issues.push({
      id: 'meta-desc-long',
      category: 'metaDescription',
      title: `Meta Description May Truncate (${metaDescription.length} characters)`,
      severity: 'Opportunity',
      explanation: `The meta description is ${metaDescription.length} characters long, exceeding the common ~160-character snippet display limit.`,
      whyItMatters:
        'Search engines often truncate overly long descriptions, cutting off key messaging.',
      recommendation: 'Tighten the copy to 120–160 characters while preserving the most important information.',
    });
  } else {
    issues.push({
      id: 'meta-desc-good',
      category: 'metaDescription',
      title: `Meta Description Is Well-Sized (${metaDescription.length} characters)`,
      severity: 'Passed',
      explanation: `A non-empty meta description of ${metaDescription.length} characters was detected.`,
      whyItMatters:
        'Well-crafted descriptions help searchers quickly understand your page and improve snippet clarity.',
      recommendation: 'No action needed. Keep descriptions unique for every indexable URL.',
    });
  }

  if (metaDescription.hasMultiple) {
    issues.push({
      id: 'meta-desc-multiple',
      category: 'metaDescription',
      title: `Multiple Meta Description Tags (${metaDescription.count} found)`,
      severity: 'Warning',
      explanation: `The page defines ${metaDescription.count} <meta name="description"> elements.`,
      whyItMatters:
        'Duplicate meta descriptions cause conflicting signals for search engines and social scrapers.',
      recommendation: 'Remove duplicate tags so only one accurate meta description remains.',
      affectedItems: metaDescription.allDescriptions.map((d, i) => `Description #${i + 1}: ${d || '(empty)'}`),
    });
  }

  // =========================================================================
  // C. HEADING STRUCTURE
  // =========================================================================
  if (!headings.hasH1) {
    issues.push({
      id: 'h1-missing',
      category: 'headings',
      title: 'Missing H1 Heading',
      severity: 'Critical',
      explanation: 'No <h1> element was found in the analyzed HTML document.',
      whyItMatters:
        'The H1 heading clearly signals the primary topic of the page to both visitors and assistive technologies.',
      recommendation: 'Add a single descriptive <h1> heading that matches the main purpose of the page.',
      exampleCode: '<h1>Free Website SEO Analyzer</h1>',
    });
  } else if (headings.hasMultipleH1) {
    issues.push({
      id: 'h1-multiple',
      category: 'headings',
      title: `Multiple H1 Headings Found (${headings.h1Count})`,
      severity: 'Warning',
      explanation: `The HTML contains ${headings.h1Count} <h1> elements. Best practice for landing pages and articles is typically one primary H1.`,
      whyItMatters:
        'Multiple H1s can dilute the clear visual and semantic hierarchy of the page outline.',
      recommendation: 'Keep one primary <h1> for the main page title and convert secondary headings to <h2> or <h3>.',
      affectedItems: headings.headings
        .filter((h) => h.level === 1)
        .map((h) => `H1: ${h.text || '(empty)'}`),
    });
  } else {
    issues.push({
      id: 'h1-good',
      category: 'headings',
      title: 'Single H1 Heading Present',
      severity: 'Passed',
      explanation: `One <h1> heading was found: "${headings.headings.find((h) => h.level === 1)?.text || '(empty)'}".`,
      whyItMatters:
        'A single, clear H1 gives search engines and screen-reader users an unmistakable starting point.',
      recommendation: 'No action needed.',
    });
  }

  if (headings.h2Count === 0 && headings.totalHeadings > 0) {
    issues.push({
      id: 'h2-missing',
      category: 'headings',
      title: 'No H2 Subheadings Found',
      severity: 'Opportunity',
      explanation: 'The page contains headings, but no <h2> elements were detected to break content into major sections.',
      whyItMatters:
        'Logical H2 subheadings improve scannability and help users jump straight to relevant sections.',
      recommendation: 'Structure main content blocks with descriptive <h2> subheadings.',
    });
  }

  if (headings.hierarchyIssues.length > 0) {
    issues.push({
      id: 'heading-hierarchy-skip',
      category: 'headings',
      title: `Heading Hierarchy Issues (${headings.hierarchyIssues.length})`,
      severity: 'Warning',
      explanation: 'One or more heading levels jump out of order (for example, skipping from H1 directly to H3).',
      whyItMatters:
        'Consistent sequential heading levels help screen readers and crawlers understand document structure.',
      recommendation: 'Adjust heading tags so levels progress sequentially (H1 → H2 → H3) and use CSS for font sizing instead.',
      affectedItems: headings.hierarchyIssues.slice(0, 12),
    });
  } else if (headings.totalHeadings >= 2) {
    issues.push({
      id: 'heading-hierarchy-good',
      category: 'headings',
      title: 'Logical Heading Hierarchy',
      severity: 'Passed',
      explanation: `All ${headings.totalHeadings} headings follow a clean, sequential nesting order without skipped levels.`,
      whyItMatters: 'Proper nesting improves accessibility and readability.',
      recommendation: 'No action needed.',
    });
  }

  if (headings.emptyHeadingCount > 0) {
    issues.push({
      id: 'heading-empty',
      category: 'headings',
      title: `Empty Heading Tag(s) Detected (${headings.emptyHeadingCount})`,
      severity: 'Warning',
      explanation: `${headings.emptyHeadingCount} heading element(s) contain no visible text.`,
      whyItMatters:
        'Empty headings create confusing stops for screen-reader navigation and add no semantic meaning.',
      recommendation: 'Add meaningful text or remove unused empty heading tags.',
    });
  }

  // =========================================================================
  // D. IMAGE SEO
  // =========================================================================
  if (images.total === 0) {
    issues.push({
      id: 'images-none',
      category: 'images',
      title: 'No <img> Elements Found in Static HTML',
      severity: 'Passed',
      explanation: 'No image tags were detected in the analyzed HTML document.',
      whyItMatters:
        'There are no image accessibility failures in the markup. Visual content may still enrich user engagement if relevant.',
      recommendation: 'If the page benefits from visuals, add optimized images with descriptive alt text and explicit width/height.',
    });
  } else {
    if (images.missingAltCount > 0) {
      issues.push({
        id: 'images-missing-alt',
        category: 'images',
        title: `Images Missing Alt Attributes (${images.missingAltCount} of ${images.total})`,
        severity: 'Critical',
        explanation: `${images.missingAltCount} image(s) do not have an alt attribute at all.`,
        whyItMatters:
          'Screen readers cannot describe images without alt attributes, and search engines lose valuable visual context.',
        recommendation:
          'Add concise, descriptive alt text to meaningful images, or alt="" for purely decorative images.',
        exampleCode: '<img src="seo-report.png" alt="Sample website SEO audit scorecard" width="800" height="500" loading="lazy" />',
        affectedItems: images.images
          .filter((img) => img.status === 'missing-alt')
          .slice(0, 12)
          .map((img) => img.src),
      });
    } else {
      issues.push({
        id: 'images-all-have-alt',
        category: 'images',
        title: `All ${images.total} Images Include Alt Attributes`,
        severity: 'Passed',
        explanation: 'Every <img> element in the analyzed HTML defines an alt attribute.',
        whyItMatters: 'Providing alt attributes satisfies foundational image accessibility standards.',
        recommendation: 'Continue reviewing alt text to ensure descriptions stay accurate and natural.',
      });
    }

    const nonDecorativeEmpty = images.emptyAltCount - images.decorativeEmptyAltCount;
    if (nonDecorativeEmpty > 0) {
      issues.push({
        id: 'images-empty-alt',
        category: 'images',
        title: `Images With Empty Alt Text (${nonDecorativeEmpty})`,
        severity: 'Warning',
        explanation: `${nonDecorativeEmpty} image(s) have alt="" without role="presentation" or aria-hidden="true".`,
        whyItMatters:
          'Empty alt text is valid only for purely decorative images; informative images need descriptive text.',
        recommendation:
          'Verify whether each image is decorative. If it conveys information, add descriptive alt text.',
        affectedItems: images.images
          .filter((img) => img.status === 'empty-alt' && !img.isDecorative)
          .slice(0, 12)
          .map((img) => img.src),
      });
    }

    if (images.shortOrGenericAltCount > 0) {
      issues.push({
        id: 'images-generic-alt',
        category: 'images',
        title: `Short or Generic Alt Text (${images.shortOrGenericAltCount})`,
        severity: 'Opportunity',
        explanation: `${images.shortOrGenericAltCount} image(s) use very short (< 4 characters) or generic alt text (such as "image" or a camera filename).`,
        whyItMatters:
          'Descriptive alt text improves accessibility and helps search engines understand image subjects.',
        recommendation: 'Replace generic labels with concise descriptions explaining what the image depicts.',
        affectedItems: images.images
          .filter((img) => img.status === 'short-alt' || img.status === 'generic-alt')
          .slice(0, 12)
          .map((img) => `${img.src} → alt="${img.alt ?? ''}"`),
      });
    }

    if (images.total > 1 && images.lazyLoadedCount === 0) {
      issues.push({
        id: 'images-no-lazy',
        category: 'images',
        title: 'No Lazy-Loaded Images Detected',
        severity: 'Opportunity',
        explanation: `None of the ${images.total} images use loading="lazy".`,
        whyItMatters:
          'Deferring off-screen images reduces initial page weight and can improve loading speed on slower connections.',
        recommendation: 'Add loading="lazy" to below-the-fold images (keep the primary above-the-fold hero image eager).',
        exampleCode: '<img src="gallery-item.webp" alt="Client website showcase" loading="lazy" />',
      });
    } else if (images.lazyLoadedCount > 0) {
      issues.push({
        id: 'images-lazy-present',
        category: 'images',
        title: `Lazy Loading Used (${images.lazyLoadedCount} of ${images.total} images)`,
        severity: 'Passed',
        explanation: `${images.lazyLoadedCount} image(s) include loading="lazy".`,
        whyItMatters: 'Lazy loading avoids downloading off-screen images before visitors scroll to them.',
        recommendation: 'No action needed. Avoid putting loading="lazy" on your main above-the-fold hero image.',
      });
    }
  }

  // =========================================================================
  // E. LINK ANALYSIS (never claims links are broken without HTTP checks)
  // =========================================================================
  if (links.total === 0) {
    issues.push({
      id: 'links-none',
      category: 'links',
      title: 'No Anchor Links Detected',
      severity: 'Opportunity',
      explanation: 'No <a> link elements were found in the analyzed HTML.',
      whyItMatters:
        'Internal links help visitors navigate your site and help search engines discover related pages.',
      recommendation: 'Add contextual internal links to key pages and supporting resources.',
    });
  } else {
    if (links.missingHrefCount > 0) {
      issues.push({
        id: 'links-missing-href',
        category: 'links',
        title: `Links Without Valid href (${links.missingHrefCount})`,
        severity: 'Warning',
        explanation: `${links.missingHrefCount} <a> element(s) are missing an href attribute or have an empty href.`,
        whyItMatters:
          'Anchor elements without href are not keyboard-focusable links and cannot be crawled by search engines.',
        recommendation: 'Use a real destination URL, or replace interactive triggers with a semantic <button> element.',
        affectedItems: links.links
          .filter((l) => l.type === 'missing-href')
          .slice(0, 10)
          .map((l) => l.text || '(empty anchor element)'),
      });
    }

    if (links.malformedCount > 0) {
      issues.push({
        id: 'links-malformed',
        category: 'links',
        title: `Potentially Malformed or javascript: URLs (${links.malformedCount})`,
        severity: 'Warning',
        explanation: `${links.malformedCount} link(s) use potentially malformed URLs, unknown schemes, or javascript: href values.`,
        whyItMatters:
          'Invalid URL syntax and javascript: links reduce crawlability and accessibility. (Note: links are not HTTP-checked for 404/broken status.)',
        recommendation: 'Fix URL syntax and replace javascript: anchors with semantic buttons or real URLs.',
        affectedItems: links.links
          .filter((l) => l.isMalformed)
          .slice(0, 10)
          .map((l) => `${l.href ?? '(empty)'}${l.text ? ` ("${l.text}")` : ''}`),
      });
    }

    if (links.emptyAnchorTextCount > 0) {
      issues.push({
        id: 'links-empty-text',
        category: 'links',
        title: `Links With Empty Anchor Text (${links.emptyAnchorTextCount})`,
        severity: 'Warning',
        explanation: `${links.emptyAnchorTextCount} link(s) have no visible text, aria-label, title, or nested image alt text.`,
        whyItMatters:
          'Descriptive anchor text tells both users and search engines where a link leads.',
        recommendation: 'Add clear descriptive text or an aria-label attribute to icon-only links.',
        exampleCode: '<a href="/services" aria-label="Explore VJ Enterprises SEO services">Explore Services</a>',
        affectedItems: links.links
          .filter((l) => l.hasEmptyText)
          .slice(0, 10)
          .map((l) => l.href || '(missing href)'),
      });
    }

    if (links.unsafeBlankCount > 0) {
      issues.push({
        id: 'links-unsafe-blank',
        category: 'links',
        title: `External Links Opening in New Tab Without rel="noopener" (${links.unsafeBlankCount})`,
        severity: 'Opportunity',
        explanation: `${links.unsafeBlankCount} link(s) use target="_blank" without rel="noopener" or rel="noreferrer".`,
        whyItMatters:
          'Adding rel="noopener noreferrer" strengthens browser security and prevents legacy opener access.',
        recommendation: 'Add rel="noopener noreferrer" to all target="_blank" links.',
        exampleCode: '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Visit Site</a>',
      });
    }

    if (links.internalCount === 0) {
      issues.push({
        id: 'links-no-internal',
        category: 'links',
        title: 'No Internal Links Detected',
        severity: 'Opportunity',
        explanation: 'No internal links were identified in the analyzed HTML.',
        whyItMatters:
          'Internal linking spreads navigation context across your site and helps users discover related services or articles.',
        recommendation: 'Add relevant internal links pointing to important pages on your domain.',
      });
    } else if (
      links.missingHrefCount === 0 &&
      links.malformedCount === 0 &&
      links.emptyAnchorTextCount === 0
    ) {
      issues.push({
        id: 'links-healthy-markup',
        category: 'links',
        title: `Clean Link Markup (${links.internalCount} internal, ${links.externalCount} external)`,
        severity: 'Passed',
        explanation: `All ${links.total} links have valid href syntax and accessible names. External destinations were not HTTP-checked.`,
        whyItMatters: 'Well-formed links support crawlability and keyboard accessibility.',
        recommendation: 'Periodically verify live HTTP status codes with your server logs or a dedicated link checker.',
      });
    }
  }

  // =========================================================================
  // F. TECHNICAL SEO
  // =========================================================================
  if (!technical.canonical.exists) {
    issues.push({
      id: 'tech-canonical-missing',
      category: 'technical',
      title: 'Missing Canonical Tag',
      severity: 'Warning',
      explanation: 'No <link rel="canonical"> element was found in the HTML.',
      whyItMatters:
        'Canonical tags tell search engines which URL is the preferred version when duplicates or query parameters exist.',
      recommendation: 'Add an absolute self-referencing canonical URL inside <head>.',
      exampleCode: '<link rel="canonical" href="https://example.com/page/" />',
    });
  } else if (!technical.canonical.isValid) {
    issues.push({
      id: 'tech-canonical-invalid',
      category: 'technical',
      title: 'Invalid Canonical URL',
      severity: 'Critical',
      explanation: `The canonical tag value ("${technical.canonical.href ?? ''}") is empty or malformed.`,
      whyItMatters: 'An invalid canonical tag may be ignored or misdirect indexing signals.',
      recommendation: 'Use a valid, absolute HTTPS URL in the canonical href attribute.',
    });
  } else if (technical.canonical.count > 1) {
    issues.push({
      id: 'tech-canonical-multiple',
      category: 'technical',
      title: `Multiple Canonical Tags (${technical.canonical.count})`,
      severity: 'Warning',
      explanation: 'More than one <link rel="canonical"> tag was found.',
      whyItMatters: 'Conflicting canonical tags can cause search engines to ignore all of them.',
      recommendation: 'Keep only one canonical link tag pointing to the preferred URL.',
      affectedItems: technical.canonical.allValues,
    });
  } else {
    issues.push({
      id: 'tech-canonical-good',
      category: 'technical',
      title: 'Canonical Tag Present',
      severity: 'Passed',
      explanation: `Valid canonical tag found: ${technical.canonical.href}`,
      whyItMatters: 'A clear canonical URL consolidates search signals and prevents duplicate URL confusion.',
      recommendation: technical.canonical.isRelative
        ? 'Consider using an absolute HTTPS URL for maximum compatibility.'
        : 'No action needed.',
    });
  }

  if (technical.robots.isNoindex) {
    issues.push({
      id: 'tech-robots-noindex',
      category: 'technical',
      title: 'Page Is Marked noindex',
      severity: 'Critical',
      explanation: `Meta robots directive contains "noindex" (${technical.robots.content}).`,
      whyItMatters:
        'Search engines will exclude this page from search results while noindex is present.',
      recommendation:
        'If this page should rank organically, remove "noindex" or update it to "index, follow". Keep noindex only for private or utility pages.',
      exampleCode: '<meta name="robots" content="index, follow" />',
    });
  } else if (technical.robots.exists) {
    issues.push({
      id: 'tech-robots-good',
      category: 'technical',
      title: 'Meta Robots Allows Indexing',
      severity: 'Passed',
      explanation: `Detected meta robots directive: "${technical.robots.content}".`,
      whyItMatters: 'Explicitly allowing indexing ensures crawlers understand how to treat the page.',
      recommendation: 'No action needed.',
    });
  } else {
    issues.push({
      id: 'tech-robots-default',
      category: 'technical',
      title: 'No Meta Robots Tag (Indexable by Default)',
      severity: 'Opportunity',
      explanation: 'No <meta name="robots"> tag is set. Search engines treat this as index, follow by default.',
      whyItMatters:
        'Setting an explicit robots tag helps avoid accidental misconfiguration and allows snippet preferences like max-image-preview:large.',
      recommendation: 'Optionally add an explicit robots meta tag for important landing pages.',
      exampleCode: '<meta name="robots" content="index, follow, max-image-preview:large" />',
    });
  }

  if (!technical.viewport.exists) {
    issues.push({
      id: 'tech-viewport-missing',
      category: 'technical',
      title: 'Missing Viewport Meta Tag',
      severity: 'Critical',
      explanation: 'The HTML does not include a <meta name="viewport"> tag.',
      whyItMatters:
        'Without a viewport tag, mobile browsers zoom out to desktop width, creating a poor mobile experience.',
      recommendation: 'Add a responsive viewport meta tag inside <head>.',
      exampleCode: '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    });
  } else if (!technical.viewport.hasDeviceWidth) {
    issues.push({
      id: 'tech-viewport-incomplete',
      category: 'technical',
      title: 'Viewport Tag Missing width=device-width',
      severity: 'Warning',
      explanation: `Viewport meta value "${technical.viewport.content}" does not specify width=device-width.`,
      whyItMatters: 'Responsive layouts require width=device-width to adapt properly to mobile screens.',
      recommendation: 'Update the viewport meta tag to include width=device-width, initial-scale=1.0.',
    });
  } else if (technical.viewport.disablesZoom) {
    issues.push({
      id: 'tech-viewport-no-zoom',
      category: 'technical',
      title: 'Viewport Disables User Zoom',
      severity: 'Warning',
      explanation: `The viewport tag ("${technical.viewport.content}") restricts pinch-to-zoom.`,
      whyItMatters: 'Blocking zoom hurts accessibility for low-vision visitors.',
      recommendation: 'Remove user-scalable=no and maximum-scale=1 from the viewport meta tag.',
    });
  } else {
    issues.push({
      id: 'tech-viewport-good',
      category: 'technical',
      title: 'Mobile Viewport Configured Properly',
      severity: 'Passed',
      explanation: `Valid responsive viewport detected: "${technical.viewport.content}".`,
      whyItMatters: 'Proper viewport settings ensure the page scales cleanly across phones and tablets.',
      recommendation: 'No action needed.',
    });
  }

  if (!technical.htmlLang.exists) {
    issues.push({
      id: 'tech-lang-missing',
      category: 'technical',
      title: 'Missing HTML lang Attribute',
      severity: 'Warning',
      explanation: 'The root <html> element does not specify a lang attribute.',
      whyItMatters:
        'The lang attribute helps screen readers select correct pronunciation and assists search engines with language targeting.',
      recommendation: 'Add a valid BCP-47 language code to the <html> tag (e.g., lang="en" or lang="en-IN").',
      exampleCode: '<html lang="en">',
    });
  } else if (!technical.htmlLang.isValidFormat) {
    issues.push({
      id: 'tech-lang-invalid',
      category: 'technical',
      title: `Potentially Invalid lang Attribute ("${technical.htmlLang.value}")`,
      severity: 'Warning',
      explanation: 'The lang attribute value does not match standard BCP-47 format.',
      whyItMatters: 'Assistive tech and crawlers rely on valid language tags.',
      recommendation: 'Use a standard code such as "en", "en-US", "en-IN", or "hi".',
    });
  } else {
    issues.push({
      id: 'tech-lang-good',
      category: 'technical',
      title: `HTML lang Attribute Set ("${technical.htmlLang.value}")`,
      severity: 'Passed',
      explanation: `The document declares language "${technical.htmlLang.value}".`,
      whyItMatters: 'Accurate language metadata supports accessibility and international search.',
      recommendation: 'No action needed.',
    });
  }

  if (!technical.charset.exists) {
    issues.push({
      id: 'tech-charset-missing',
      category: 'technical',
      title: 'Missing Character Encoding Declaration',
      severity: 'Opportunity',
      explanation: 'No <meta charset> declaration was detected.',
      whyItMatters: 'Declaring UTF-8 prevents garbled characters and ensures consistent browser parsing.',
      recommendation: 'Add <meta charset="UTF-8" /> near the top of <head>.',
      exampleCode: '<meta charset="UTF-8" />',
    });
  }

  if (technical.openGraph.missingCore.length > 0) {
    issues.push({
      id: 'tech-og-incomplete',
      category: 'technical',
      title:
        technical.openGraph.count === 0
          ? 'Missing Open Graph Meta Tags'
          : `Incomplete Open Graph Tags (${technical.openGraph.missingCore.length} missing)`,
      severity: technical.openGraph.count === 0 ? 'Warning' : 'Opportunity',
      explanation: `Missing core Open Graph tags: ${technical.openGraph.missingCore.join(', ')}.`,
      whyItMatters:
        'Open Graph metadata controls how your page looks when shared on LinkedIn, Facebook, WhatsApp, and Slack.',
      recommendation: 'Add all core Open Graph tags with a high-resolution preview image (1200×630 recommended).',
      exampleCode:
        '<meta property="og:title" content="Page Title" />\n<meta property="og:description" content="Concise page summary" />\n<meta property="og:image" content="https://example.com/preview.png" />\n<meta property="og:url" content="https://example.com/page/" />\n<meta property="og:type" content="website" />',
      affectedItems: technical.openGraph.missingCore,
    });
  } else {
    issues.push({
      id: 'tech-og-good',
      category: 'technical',
      title: 'Core Open Graph Tags Present',
      severity: 'Passed',
      explanation: `All 5 core Open Graph tags (${technical.openGraph.count} total og:* tags) are present.`,
      whyItMatters: 'Complete Open Graph tags create richer social sharing previews.',
      recommendation: 'No action needed.',
    });
  }

  if (technical.twitterCard.missingCore.length > 0) {
    issues.push({
      id: 'tech-twitter-incomplete',
      category: 'technical',
      title:
        technical.twitterCard.count === 0
          ? 'Missing Twitter / X Card Tags'
          : `Incomplete Twitter Card Tags (${technical.twitterCard.missingCore.length} missing)`,
      severity: 'Opportunity',
      explanation: `Missing core Twitter Card tags: ${technical.twitterCard.missingCore.join(', ')}.`,
      whyItMatters:
        'Twitter Card metadata produces clean, image-rich cards when URLs are shared on X/Twitter.',
      recommendation: 'Add summary_large_image Twitter Card tags matching your Open Graph metadata.',
      exampleCode:
        '<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="Page Title" />\n<meta name="twitter:description" content="Concise summary" />\n<meta name="twitter:image" content="https://example.com/preview.png" />',
      affectedItems: technical.twitterCard.missingCore,
    });
  } else {
    issues.push({
      id: 'tech-twitter-good',
      category: 'technical',
      title: 'Twitter / X Card Tags Complete',
      severity: 'Passed',
      explanation: `All 4 core Twitter Card tags are configured (${technical.twitterCard.tags['twitter:card']}).`,
      whyItMatters: 'Complete card metadata improves social snippet appearance on X/Twitter.',
      recommendation: 'No action needed.',
    });
  }

  if (technical.structuredData.invalidJsonLdCount > 0) {
    issues.push({
      id: 'tech-schema-invalid',
      category: 'technical',
      title: `Invalid JSON-LD Structured Data (${technical.structuredData.invalidJsonLdCount})`,
      severity: 'Critical',
      explanation: 'One or more application/ld+json script blocks could not be parsed as valid JSON.',
      whyItMatters: 'Syntax errors invalidate structured data and prevent rich result eligibility.',
      recommendation: 'Fix JSON syntax errors (trailing commas, unescaped quotes) and verify schema structure.',
      affectedItems: technical.structuredData.parseErrors,
    });
  } else if (technical.structuredData.validJsonLdCount > 0) {
    issues.push({
      id: 'tech-schema-good',
      category: 'technical',
      title: `Valid JSON-LD Structured Data Found (${technical.structuredData.validJsonLdCount})`,
      severity: 'Passed',
      explanation: `Parsed ${technical.structuredData.validJsonLdCount} JSON-LD block(s)${technical.structuredData.types.length ? ` with types: ${technical.structuredData.types.join(', ')}` : ''}.`,
      whyItMatters:
        'Structured data helps search engines understand entities, services, FAQs, and articles more accurately.',
      recommendation: 'Keep schema markup aligned 1:1 with visible page content.',
    });
  } else {
    issues.push({
      id: 'tech-schema-missing',
      category: 'technical',
      title: 'No JSON-LD Structured Data Detected',
      severity: 'Opportunity',
      explanation: 'No <script type="application/ld+json"> structured data blocks were found.',
      whyItMatters:
        'Appropriate Schema.org markup (Organization, WebApplication, Article, FAQPage, BreadcrumbList) helps search engines interpret your page.',
      recommendation: 'Add accurate JSON-LD structured data matching visible content on the page.',
      exampleCode:
        '<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "WebPage",\n  "name": "Example Page"\n}\n</script>',
    });
  }

  // =========================================================================
  // G. CONTENT ANALYSIS
  // =========================================================================
  if (content.wordCount === 0) {
    issues.push({
      id: 'content-empty',
      category: 'content',
      title: 'No Visible Text Content Found',
      severity: 'Critical',
      explanation: 'Zero visible words were extracted from the static HTML <body>.',
      whyItMatters:
        'Search engines may see an empty shell if content is missing or rendered solely by JavaScript.',
      recommendation:
        'Ensure meaningful copy exists in the HTML (or pre-render/SSR important pages).',
    });
  } else if (content.wordCount < 150) {
    issues.push({
      id: 'content-thin',
      category: 'content',
      title: `Low Word Count (${content.wordCount} words)`,
      severity: 'Warning',
      explanation: `Only ~${content.wordCount} visible words were extracted from the static HTML.`,
      whyItMatters:
        'Very thin content often fails to thoroughly answer visitor questions or demonstrate topical depth. (Note: JS-rendered text is not included.)',
      recommendation:
        'Add helpful, original copy covering user questions, benefits, or supporting context—aim for 300+ words on core landing pages where appropriate.',
    });
  } else if (content.wordCount < 300) {
    issues.push({
      id: 'content-moderate',
      category: 'content',
      title: `Moderate Word Count (${content.wordCount} words)`,
      severity: 'Opportunity',
      explanation: `Approximately ${content.wordCount} visible words were extracted from the static HTML.`,
      whyItMatters:
        'Expanding helpful detail can improve clarity and topical coverage without fluff.',
      recommendation: 'Consider adding FAQs, examples, or concise explanatory sections if useful to readers.',
    });
  } else {
    issues.push({
      id: 'content-good-depth',
      category: 'content',
      title: `Solid Content Depth (~${content.wordCount} words)`,
      severity: 'Passed',
      explanation: `Approximately ${content.wordCount} visible words across ${content.paragraphCount} paragraph(s) were extracted from the HTML.`,
      whyItMatters:
        'Sufficient readable content helps visitors and search engines understand page substance.',
      recommendation: 'Keep content accurate, concise, and easy to scan with subheadings and short paragraphs.',
    });
  }

  if (!content.hasMainLandmark) {
    issues.push({
      id: 'content-no-main-landmark',
      category: 'content',
      title: 'Missing <main> Semantic Landmark',
      severity: 'Opportunity',
      explanation: 'No <main> element (or role="main") was detected in the document.',
      whyItMatters:
        'Semantic HTML5 landmarks help screen readers jump directly to primary content and clarify layout structure.',
      recommendation: 'Wrap primary page content inside a <main> element.',
      exampleCode: '<main id="main-content">\n  <h1>Page Title</h1>\n  <p>Primary content...</p>\n</main>',
    });
  } else {
    issues.push({
      id: 'content-semantic-good',
      category: 'content',
      title: `Semantic Layout Landmarks Found (${content.semanticLandmarksFound.length})`,
      severity: 'Passed',
      explanation: `Detected semantic landmark element(s): ${content.semanticLandmarksFound.join(', ')}.`,
      whyItMatters: 'Semantic HTML improves both accessibility and document readability.',
      recommendation: 'No action needed.',
    });
  }

  // Sort: Critical -> Warning -> Opportunity -> Passed
  const order: Record<SeoIssue['severity'], number> = {
    Critical: 0,
    Warning: 1,
    Opportunity: 2,
    Passed: 3,
  };
  return issues.sort((a, b) => order[a.severity] - order[b.severity]);
}
