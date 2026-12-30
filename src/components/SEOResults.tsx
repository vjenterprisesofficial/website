import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  FileText,
  Heading,
  Image as ImageIcon,
  Info,
  Link2,
  ListChecks,
  XCircle,
} from 'lucide-react';
import type { CategoryId, SeoAnalysisResult, Severity } from '../types/seo';
import SEOScore from './SEOScore';
import CategoryBreakdown from './CategoryBreakdown';
import IssueCard from './IssueCard';
import DownloadReport from './DownloadReport';
import ConsultationCTA from './ConsultationCTA';

interface SEOResultsProps {
  result: SeoAnalysisResult;
}

type InspectorTab = 'recommendations' | 'headings' | 'images-links' | 'technical';

export default function SEOResults({ result }: SEOResultsProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    result.issues
      .filter((i) => i.severity === 'Critical' || i.severity === 'Warning')
      .slice(0, 3)
      .forEach((i) => initial.add(i.id));
    return initial;
  });
  const [activeTab, setActiveTab] = useState<InspectorTab>('recommendations');

  const filteredIssues = useMemo(() => {
    return result.issues.filter((issue) => {
      if (activeCategory !== 'all' && issue.category !== activeCategory) return false;
      if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
      return true;
    });
  }, [result.issues, activeCategory, severityFilter]);

  const toggleIssue = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(filteredIssues.map((i) => i.id)));
  const collapseAll = () => setExpandedIds(new Set());

  const handleSelectCategory = (cat: CategoryId | 'all') => {
    setActiveCategory(cat);
    if (cat !== 'all') setActiveTab('recommendations');
  };

  const { rawAnalysis } = result;

  const flaggedLinks = useMemo(
    () =>
      rawAnalysis.links.links.filter(
        (l) => l.type === 'missing-href' || l.isMalformed || l.hasEmptyText || (l.opensNewTab && !l.hasNoopener)
      ),
    [rawAnalysis.links.links]
  );

  const severityPills: Array<{ id: Severity | 'all'; label: string; count: number }> = [
    { id: 'all', label: 'All', count: result.issues.length },
    { id: 'Critical', label: 'Critical', count: result.score.counts.critical },
    { id: 'Warning', label: 'Warnings', count: result.score.counts.warnings },
    { id: 'Opportunity', label: 'Opportunities', count: result.score.counts.opportunities },
    { id: 'Passed', label: 'Passed', count: result.score.counts.passed },
  ];

  const inspectorTabs: Array<{ id: InspectorTab; label: string; Icon: typeof ListChecks }> = [
    { id: 'recommendations', label: `Recommendations (${result.issues.length})`, Icon: ListChecks },
    { id: 'headings', label: `Headings (${rawAnalysis.headings.totalHeadings})`, Icon: Heading },
    {
      id: 'images-links',
      label: `Images & Links (${rawAnalysis.images.total}/${rawAnalysis.links.total})`,
      Icon: ImageIcon,
    },
    { id: 'technical', label: 'Technical & Content', Icon: Code2 },
  ];

  return (
    <div className="space-y-6" aria-live="polite">
      {/* 1. Overall Score */}
      <SEOScore score={result.score} source={result.source} />

      {/* 2. Category Breakdown */}
      <CategoryBreakdown
        categories={result.score.categories}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* 3. Tabbed Inspector */}
      <section className="seo-card overflow-hidden">
        <div
          role="tablist"
          aria-label="Detailed analysis sections"
          className="flex gap-1 overflow-x-auto border-b border-black/10 bg-[var(--seo-surface-muted)] p-2"
        >
          {inspectorTabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3.5 py-2 text-xs font-semibold transition',
                  active
                    ? 'bg-[#e4422d] text-white shadow-sm'
                    : 'bg-transparent text-[var(--seo-muted)] hover:bg-black/5 hover:text-[var(--seo-text)]',
                ].join(' ')}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {/* RECOMMENDATIONS TAB */}
          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {severityPills.map((pill) => {
                    const active = severityFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setSeverityFilter(pill.id)}
                        className={[
                          'cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition',
                          active
                            ? 'border-[#e4422d] bg-[#e4422d] text-white'
                            : 'border-black/12 bg-[var(--seo-bg)] text-[var(--seo-text)] hover:border-[#e4422d]',
                        ].join(' ')}
                      >
                        {pill.label} ({pill.count})
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={expandAll}
                    className="cursor-pointer border-0 bg-transparent font-semibold text-[#e4422d] hover:underline"
                  >
                    Expand all
                  </button>
                  <span className="text-[var(--seo-muted)]">·</span>
                  <button
                    type="button"
                    onClick={collapseAll}
                    className="cursor-pointer border-0 bg-transparent font-semibold text-[var(--seo-muted)] hover:underline"
                  >
                    Collapse all
                  </button>
                </div>
              </div>

              {filteredIssues.length === 0 ? (
                <p className="rounded-xl border border-dashed border-black/15 p-6 text-center text-sm text-[var(--seo-muted)]">
                  No checks match the selected filter.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredIssues.map((issue) => (
                    <IssueCard
                      key={issue.id}
                      issue={issue}
                      isExpanded={expandedIds.has(issue.id)}
                      onToggle={() => toggleIssue(issue.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* HEADING STRUCTURE TAB */}
          {activeTab === 'headings' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {([1, 2, 3, 4, 5, 6] as const).map((lvl) => (
                  <div
                    key={lvl}
                    className="rounded-xl border border-black/10 bg-[var(--seo-surface-muted)] p-3 text-center"
                  >
                    <p className="text-[11px] font-semibold uppercase text-[var(--seo-muted)]">H{lvl}</p>
                    <p className="mt-0.5 text-xl font-extrabold text-[var(--seo-text)]">
                      {rawAnalysis.headings.counts[lvl]}
                    </p>
                  </div>
                ))}
              </div>

              {rawAnalysis.headings.headings.length === 0 ? (
                <p className="rounded-xl border border-dashed border-black/15 p-6 text-center text-sm text-[var(--seo-muted)]">
                  No heading elements (H1–H6) were found in the HTML.
                </p>
              ) : (
                <ol className="m-0 list-none space-y-2 p-0">
                  {rawAnalysis.headings.headings.map((h, idx) => (
                    <li
                      key={`heading-${idx}`}
                      style={{ marginLeft: `${Math.min(h.level - 1, 5) * 18}px` }}
                      className={[
                        'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-xs',
                        h.skippedFrom
                          ? 'border-amber-300 bg-amber-50'
                          : 'border-black/10 bg-[var(--seo-bg)]',
                      ].join(' ')}
                    >
                      <span className="rounded bg-[#e4422d]/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#c63522]">
                        H{h.level}
                      </span>
                      <span className={h.isEmpty ? 'italic text-amber-700' : 'font-medium text-[var(--seo-text)]'}>
                        {h.isEmpty ? '(empty heading)' : h.text}
                      </span>
                      {h.skippedFrom && (
                        <span className="ml-auto rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          Skipped from H{h.skippedFrom}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* IMAGES & LINKS TAB */}
          {activeTab === 'images-links' && (
            <div className="space-y-6">
              {/* Images summary */}
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-base font-bold text-[var(--seo-text)]">
                  <ImageIcon size={17} aria-hidden="true" />
                  Image SEO ({rawAnalysis.images.total} total)
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Missing Alt</p>
                    <p className="text-lg font-bold text-red-600">{rawAnalysis.images.missingAltCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Empty Alt</p>
                    <p className="text-lg font-bold text-amber-600">{rawAnalysis.images.emptyAltCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Descriptive Alt</p>
                    <p className="text-lg font-bold text-green-600">{rawAnalysis.images.descriptiveAltCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Lazy-Loaded</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">{rawAnalysis.images.lazyLoadedCount}</p>
                  </div>
                </div>

                {rawAnalysis.images.images.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-black/10">
                    <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                      <thead className="bg-[var(--seo-surface-muted)] text-[11px] uppercase tracking-wide text-[var(--seo-muted)]">
                        <tr>
                          <th className="px-3 py-2.5">Image Source</th>
                          <th className="px-3 py-2.5">Alt Text</th>
                          <th className="px-3 py-2.5">Loading</th>
                          <th className="px-3 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {rawAnalysis.images.images.slice(0, 40).map((img, i) => (
                          <tr key={`img-${i}`} className="bg-[var(--seo-surface)]">
                            <td className="max-w-[220px] truncate px-3 py-2 font-mono text-[11px] text-[var(--seo-muted)]" title={img.src}>
                              {img.src}
                            </td>
                            <td className="max-w-[220px] truncate px-3 py-2 text-[var(--seo-text)]" title={img.alt ?? ''}>
                              {!img.hasAlt ? '—' : img.isAltEmpty ? '(empty)' : img.alt}
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-[var(--seo-muted)]">
                              {img.loadingAttr ?? 'eager/default'}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={[
                                  'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                                  img.status === 'descriptive'
                                    ? 'bg-green-100 text-green-800'
                                    : img.status === 'missing-alt'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-amber-100 text-amber-800',
                                ].join(' ')}
                              >
                                {img.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Links summary */}
              <div className="space-y-3 border-t border-black/10 pt-5">
                <h3 className="flex items-center gap-2 text-base font-bold text-[var(--seo-text)]">
                  <Link2 size={17} aria-hidden="true" />
                  Link Markup Analysis ({rawAnalysis.links.total} total)
                </h3>
                {rawAnalysis.links.classificationNote && (
                  <p className="flex items-start gap-1.5 rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] px-3 py-2 text-[11px] text-[var(--seo-muted)]">
                    <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{rawAnalysis.links.classificationNote}</span>
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Internal</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">{rawAnalysis.links.internalCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">External</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">{rawAnalysis.links.externalCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Empty Text</p>
                    <p className="text-lg font-bold text-amber-600">{rawAnalysis.links.emptyAnchorTextCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">No href</p>
                    <p className="text-lg font-bold text-amber-600">{rawAnalysis.links.missingHrefCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Malformed</p>
                    <p className="text-lg font-bold text-red-600">{rawAnalysis.links.malformedCount}</p>
                  </div>
                </div>

                {flaggedLinks.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-black/10">
                    <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                      <thead className="bg-[var(--seo-surface-muted)] text-[11px] uppercase tracking-wide text-[var(--seo-muted)]">
                        <tr>
                          <th className="px-3 py-2.5">href</th>
                          <th className="px-3 py-2.5">Anchor Text</th>
                          <th className="px-3 py-2.5">Flag</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {flaggedLinks.slice(0, 30).map((link, i) => {
                          const flags: string[] = [];
                          if (link.type === 'missing-href') flags.push('Missing href');
                          if (link.isMalformed) flags.push(link.type === 'javascript' ? 'javascript:' : 'Malformed');
                          if (link.hasEmptyText) flags.push('Empty text');
                          if (link.opensNewTab && !link.hasNoopener) flags.push('Missing noopener');
                          return (
                            <tr key={`flink-${i}`} className="bg-[var(--seo-surface)]">
                              <td className="max-w-[240px] truncate px-3 py-2 font-mono text-[11px] text-[var(--seo-muted)]">
                                {link.href || '(missing)'}
                              </td>
                              <td className="max-w-[180px] truncate px-3 py-2 text-[var(--seo-text)]">
                                {link.accessibleName || '(empty)'}
                              </td>
                              <td className="px-3 py-2">
                                <span className="text-[11px] font-semibold text-amber-700">
                                  {flags.join(', ')}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TECHNICAL & CONTENT TAB */}
          {activeTab === 'technical' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    label: 'Canonical Tag',
                    ok: rawAnalysis.technical.canonical.exists && rawAnalysis.technical.canonical.isValid,
                    value: rawAnalysis.technical.canonical.href ?? 'Not found',
                  },
                  {
                    label: 'Meta Robots',
                    ok: !rawAnalysis.technical.robots.isNoindex,
                    value: rawAnalysis.technical.robots.content ?? 'Default (index, follow)',
                  },
                  {
                    label: 'Viewport Meta',
                    ok: rawAnalysis.technical.viewport.exists && rawAnalysis.technical.viewport.hasDeviceWidth,
                    value: rawAnalysis.technical.viewport.content ?? 'Not found',
                  },
                  {
                    label: 'HTML lang',
                    ok: rawAnalysis.technical.htmlLang.exists && rawAnalysis.technical.htmlLang.isValidFormat,
                    value: rawAnalysis.technical.htmlLang.value ?? 'Not set',
                  },
                  {
                    label: 'Open Graph Tags',
                    ok: rawAnalysis.technical.openGraph.missingCore.length === 0,
                    value: `${5 - rawAnalysis.technical.openGraph.missingCore.length}/5 core tags`,
                  },
                  {
                    label: 'Twitter Card Tags',
                    ok: rawAnalysis.technical.twitterCard.missingCore.length === 0,
                    value: `${4 - rawAnalysis.technical.twitterCard.missingCore.length}/4 core tags`,
                  },
                  {
                    label: 'Structured Data (JSON-LD)',
                    ok:
                      rawAnalysis.technical.structuredData.validJsonLdCount > 0 &&
                      rawAnalysis.technical.structuredData.invalidJsonLdCount === 0,
                    value:
                      rawAnalysis.technical.structuredData.types.length > 0
                        ? rawAnalysis.technical.structuredData.types.join(', ')
                        : rawAnalysis.technical.structuredData.count > 0
                          ? `${rawAnalysis.technical.structuredData.invalidJsonLdCount} invalid block(s)`
                          : 'None found',
                  },
                  {
                    label: 'Character Encoding',
                    ok: rawAnalysis.technical.charset.exists,
                    value: rawAnalysis.technical.charset.value ?? 'Not declared',
                  },
                  {
                    label: 'Favicon',
                    ok: rawAnalysis.technical.favicon.exists,
                    value: rawAnalysis.technical.favicon.href ?? 'Not found',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-2.5 rounded-xl border border-black/10 bg-[var(--seo-surface-muted)] p-3.5"
                  >
                    {item.ok ? (
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-green-600" aria-hidden="true" />
                    ) : (
                      <XCircle size={17} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--seo-text)]">{item.label}</p>
                      <p className="mt-0.5 break-all text-[11px] text-[var(--seo-muted)]">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Content metrics */}
              <div className="space-y-3 border-t border-black/10 pt-5">
                <h3 className="flex items-center gap-2 text-base font-bold text-[var(--seo-text)]">
                  <FileText size={17} aria-hidden="true" />
                  Content Summary
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Approx. Words</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">
                      {rawAnalysis.content.wordCount.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Paragraphs</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">{rawAnalysis.content.paragraphCount}</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Text / HTML Ratio</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">{rawAnalysis.content.textToHtmlRatio}%</p>
                  </div>
                  <div className="rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] p-3">
                    <p className="text-[11px] text-[var(--seo-muted)]">Semantic Landmarks</p>
                    <p className="text-lg font-bold text-[var(--seo-text)]">
                      {rawAnalysis.content.semanticLandmarksFound.length}
                    </p>
                  </div>
                </div>

                {rawAnalysis.content.sampleText && (
                  <div className="rounded-xl border border-black/10 bg-[var(--seo-bg)] p-3.5">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--seo-muted)]">
                      Extracted Visible Text Preview (Plain Text Only)
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--seo-text)]">
                      {rawAnalysis.content.sampleText}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Download PDF Report */}
      <DownloadReport result={result} />

      {/* 5. Consultation CTA */}
      <ConsultationCTA />
    </div>
  );
}
