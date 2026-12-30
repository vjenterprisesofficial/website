import { useRef, type KeyboardEvent } from 'react';
import { Code2, Globe2, Upload } from 'lucide-react';
import type { AnalysisMethod } from '../types/seo';

interface MethodOption {
  id: AnalysisMethod;
  label: string;
  badge?: string;
  Icon: typeof Globe2;
}

const METHODS: MethodOption[] = [
  {
    id: 'url',
    label: 'Website URL',
    Icon: Globe2,
  },
  {
    id: 'file',
    label: 'Upload HTML File',
    badge: 'Recommended',
    Icon: Upload,
  },
  {
    id: 'paste',
    label: 'Paste HTML Source',
    Icon: Code2,
  },
];

interface AnalysisMethodSelectorProps {
  selectedMethod: AnalysisMethod;
  onSelect: (method: AnalysisMethod) => void;
  disabled?: boolean;
}

export default function AnalysisMethodSelector({
  selectedMethod,
  onSelect,
  disabled = false,
}: AnalysisMethodSelectorProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % METHODS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + METHODS.length) % METHODS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = METHODS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const next = METHODS[nextIndex];
    onSelect(next.id);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="w-full" role="region" aria-label="Choose HTML analysis method">
      <div
        role="tablist"
        aria-label="Analysis method"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {METHODS.map((method, index) => {
          const isSelected = selectedMethod === method.id;
          const Icon = method.Icon;
          return (
            <button
              key={method.id}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`method-tab-${method.id}`}
              aria-selected={isSelected}
              aria-controls={`method-panel-${method.id}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={disabled}
              onClick={() => onSelect(method.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={[
                'group relative flex items-center justify-between gap-2.5 rounded-xl border px-4 py-3 text-left transition-all duration-150',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                isSelected
                  ? 'border-[#e4422d] bg-[#e4422d]/8 shadow-sm'
                  : 'border-black/10 bg-[var(--seo-surface)] hover:border-[#e4422d]/45',
              ].join(' ')}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={[
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                    isSelected
                      ? 'bg-[#e4422d] text-white'
                      : 'bg-amber-100/70 text-[#b45309]',
                  ].join(' ')}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="truncate text-sm font-semibold leading-tight text-[var(--seo-text)]">
                  {method.label}
                </span>
              </div>
              {method.badge && (
                <span
                  className={[
                    'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                    isSelected
                      ? 'bg-[#e4422d]/15 text-[#c63522]'
                      : 'bg-slate-100 text-slate-600',
                  ].join(' ')}
                >
                  {method.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
