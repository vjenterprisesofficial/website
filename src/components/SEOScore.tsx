import { AlertTriangle, CheckCircle2, Info, Lightbulb, XCircle } from 'lucide-react';
import type { AnalysisSource, ScoreBand, SeoScoreResult } from '../types/seo';

interface SEOScoreProps {
  score: SeoScoreResult;
  source: AnalysisSource;
}

const BAND_STYLES: Record<ScoreBand, { stroke: string; badge: string; text: string }> = {
  Excellent: {
    stroke: '#16a34a',
    badge: 'bg-green-100 text-green-800 border-green-200',
    text: 'text-green-700',
  },
  Good: {
    stroke: '#0d9488',
    badge: 'bg-teal-100 text-teal-800 border-teal-200',
    text: 'text-teal-700',
  },
  'Needs Improvement': {
    stroke: '#d97706',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    text: 'text-amber-700',
  },
  Poor: {
    stroke: '#dc2626',
    badge: 'bg-red-100 text-red-800 border-red-200',
    text: 'text-red-700',
  },
};

export default function SEOScore({ score, source }: SEOScoreProps) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score.totalScore));
  const dashOffset = circumference - (progress / 100) * circumference;
  const styles = BAND_STYLES[score.band];

  const stats = [
    {
      label: 'Passed Checks',
      value: score.counts.passed,
      Icon: CheckCircle2,
      color: 'text-green-600',
      bg: 'bg-green-50 border-green-200/80',
    },
    {
      label: 'Critical Issues',
      value: score.counts.critical,
      Icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50 border-red-200/80',
    },
    {
      label: 'Warnings',
      value: score.counts.warnings,
      Icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-50 border-amber-200/80',
    },
    {
      label: 'Opportunities',
      value: score.counts.opportunities,
      Icon: Lightbulb,
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200/80',
    },
  ];

  return (
    <section className="seo-card p-5 sm:p-6" aria-labelledby="overall-score-heading">
      <div className="flex flex-col gap-6">
        {/* Progress Ring & Score Details */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg className="h-40 w-40 -rotate-90" viewBox="0 0 156 156" role="img" aria-label={`Estimated on-page SEO score: ${score.totalScore} out of 100`}>
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-slate-200"
              />
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke={styles.stroke}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="seo-ring-progress"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl font-extrabold tracking-tight ${styles.text}`}>
                {score.totalScore}
              </span>
              <span className="text-xs font-medium text-[var(--seo-muted)]">out of 100</span>
            </div>
          </div>

          <div className="space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 id="overall-score-heading" className="text-xl font-bold text-[var(--seo-text)]">
                Overall SEO Health
              </h2>
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles.badge}`}>
                {score.band}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--seo-muted)]">
              <strong className="text-[var(--seo-text)]">Source:</strong> {source.label}
              {' · '}
              {(source.htmlByteSize / 1024).toFixed(1)} KB HTML
            </p>
            <p className="flex max-w-xl items-start gap-1.5 rounded-lg border border-black/10 bg-[var(--seo-surface-muted)] px-2.5 py-2 text-[11px] leading-snug text-[var(--seo-muted)]">
              <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                Estimated on-page SEO score based solely on available HTML—not a Google ranking score.
              </span>
            </p>
          </div>
        </div>

        {/* Summary Counters Row (placed below overall score) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.Icon;
            return (
              <div
                key={stat.label}
                className={`flex flex-col items-start justify-between gap-2 rounded-xl border p-3.5 ${stat.bg}`}
              >
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${stat.color}`}>
                  <Icon size={15} aria-hidden="true" />
                  <span>{stat.label}</span>
                </div>
                <span className="text-2xl font-extrabold text-[var(--seo-text)]">{stat.value}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Horizontal linear progress scale legend */}
      <div className="mt-5 border-t border-black/10 pt-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[var(--seo-muted)]">
          <span>Score Interpretation Scale</span>
          <span>0–49 Poor · 50–74 Needs Improvement · 75–89 Good · 90–100 Excellent</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${progress}%`, backgroundColor: styles.stroke }}
          />
        </div>
      </div>
    </section>
  );
}
