import type { CategoryId, CategoryScore } from '../types/seo';

interface CategoryBreakdownProps {
  categories: CategoryScore[];
  activeCategory: CategoryId | 'all';
  onSelectCategory: (category: CategoryId | 'all') => void;
}

function getBarColor(percentage: number): string {
  if (percentage >= 90) return '#16a34a';
  if (percentage >= 75) return '#0d9488';
  if (percentage >= 50) return '#d97706';
  return '#dc2626';
}

export default function CategoryBreakdown({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  return (
    <section className="seo-card p-5 sm:p-6" aria-labelledby="category-breakdown-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="category-breakdown-heading" className="text-lg font-bold text-[var(--seo-text)]">
            Category Score Breakdown
          </h2>
          <p className="text-xs text-[var(--seo-muted)]">
            Transparent 100-point rubric. Click any category to filter recommendations below.
          </p>
        </div>
        {activeCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="cursor-pointer rounded-lg border border-black/15 bg-transparent px-3 py-1 text-xs font-semibold text-[#e4422d] hover:bg-[#e4422d]/10"
          >
            Show All Categories
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat.id;
          const color = getBarColor(cat.percentage);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'all' : cat.id)}
              aria-pressed={isSelected}
              className={[
                'flex cursor-pointer flex-col gap-2 rounded-xl border p-3.5 text-left transition',
                isSelected
                  ? 'border-[#e4422d] bg-[#e4422d]/6'
                  : 'border-black/10 bg-[var(--seo-surface-muted)] hover:border-[#e4422d]/50',
              ].join(' ')}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--seo-text)]">{cat.label}</span>
                <span className="text-xs font-bold tabular-nums text-[var(--seo-text)]">
                  {cat.score}/{cat.maxScore}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${cat.percentage}%`, backgroundColor: color }}
                />
              </div>

              <div className="flex w-full items-center justify-between gap-1 text-[11px] text-[var(--seo-muted)]">
                <span style={{ color }} className="font-semibold">
                  {cat.band} ({cat.percentage}%)
                </span>
                <span className="tabular-nums">
                  {cat.criticalCount > 0
                    ? `${cat.criticalCount} critical`
                    : cat.warningCount > 0
                      ? `${cat.warningCount} warn`
                      : `${cat.passedCount} passed`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
