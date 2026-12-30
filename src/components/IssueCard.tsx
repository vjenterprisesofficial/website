import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import type { SeoIssue, Severity } from '../types/seo';
import { CATEGORY_LABELS } from '../services/seoScoring';

interface IssueCardProps {
  issue: SeoIssue;
  isExpanded: boolean;
  onToggle: () => void;
}

const SEVERITY_META: Record<
  Severity,
  { badge: string; border: string; Icon: typeof CheckCircle2 }
> = {
  Critical: {
    badge: 'bg-red-100 text-red-800 border-red-200',
    border: 'border-l-red-600',
    Icon: XCircle,
  },
  Warning: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    border: 'border-l-amber-500',
    Icon: AlertTriangle,
  },
  Opportunity: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    border: 'border-l-blue-500',
    Icon: Lightbulb,
  },
  Passed: {
    badge: 'bg-green-100 text-green-800 border-green-200',
    border: 'border-l-green-600',
    Icon: CheckCircle2,
  },
};

export default function IssueCard({ issue, isExpanded, onToggle }: IssueCardProps) {
  const [copied, setCopied] = useState(false);
  const meta = SEVERITY_META[issue.severity];
  const Icon = meta.Icon;
  const panelId = `issue-panel-${issue.id}`;

  const handleCopyCode = async () => {
    if (!issue.exampleCode) return;
    try {
      await navigator.clipboard.writeText(issue.exampleCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <article
      className={`overflow-hidden rounded-xl border border-l-4 border-black/10 bg-[var(--seo-surface)] transition ${meta.border}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-start justify-between gap-3 border-0 bg-transparent px-4 py-3.5 text-left hover:bg-black/[0.02]"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
          <span
            className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
          >
            <Icon size={12} aria-hidden="true" />
            {issue.severity}
          </span>
          <span className="truncate text-sm font-semibold text-[var(--seo-text)] whitespace-normal">
            {issue.title}
          </span>
          <span className="hidden text-[11px] text-[var(--seo-muted)] md:inline">
            · {CATEGORY_LABELS[issue.category]}
          </span>
        </div>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`mt-0.5 shrink-0 text-[var(--seo-muted)] transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isExpanded && (
        <div
          id={panelId}
          className="space-y-3 border-t border-black/10 bg-[var(--seo-surface-muted)] px-4 py-4 text-xs leading-relaxed"
        >
          <div>
            <p className="font-semibold text-[var(--seo-text)]">What We Found</p>
            <p className="mt-0.5 text-[var(--seo-muted)]">{issue.explanation}</p>
          </div>

          <div>
            <p className="font-semibold text-[var(--seo-text)]">Why It Matters</p>
            <p className="mt-0.5 text-[var(--seo-muted)]">{issue.whyItMatters}</p>
          </div>

          <div>
            <p className="font-semibold text-[var(--seo-text)]">Recommended Solution</p>
            <p className="mt-0.5 text-[var(--seo-text)]">{issue.recommendation}</p>
          </div>

          {issue.affectedItems && issue.affectedItems.length > 0 && (
            <div>
              <p className="mb-1 font-semibold text-[var(--seo-text)]">
                Affected Items ({issue.affectedItems.length})
              </p>
              <ul className="max-h-44 list-disc space-y-1 overflow-y-auto rounded-lg border border-black/10 bg-[var(--seo-surface)] py-2 pl-6 pr-3 font-mono text-[11px] text-[var(--seo-muted)]">
                {issue.affectedItems.map((item, idx) => (
                  <li key={`${issue.id}-item-${idx}`} className="break-all">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {issue.exampleCode && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <p className="font-semibold text-[var(--seo-text)]">Example Implementation</p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-black/15 bg-[var(--seo-surface)] px-2 py-1 text-[11px] font-medium text-[var(--seo-text)] hover:border-[#e4422d]"
                >
                  {copied ? <Check size={12} className="text-green-600" aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="seo-code-block m-0 rounded-lg border border-slate-700 bg-slate-900 p-3 text-slate-100">
                <code>{issue.exampleCode}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
