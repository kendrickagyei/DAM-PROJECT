import { useDam } from '../context/DamContext';
import { TextSizePct } from '../types';

const TEXT_SIZES: { pct: TextSizePct; label: string; tokenClass: string }[] = [
  { pct: '100', label: 'A', tokenClass: 'text-label-sm' },
  { pct: '115', label: 'A+', tokenClass: 'text-label-lg' },
  { pct: '130', label: 'A++', tokenClass: 'text-label-lg' },
];

export function AccessibilityControls({ fullWidthMobile = false }: { fullWidthMobile?: boolean }) {
  const { textSize, setTextSize, highContrast, toggleHighContrast } = useDam();

  return (
    <div
      className={`flex flex-wrap items-center gap-sm max-w-full min-w-0 ${
        fullWidthMobile ? 'w-full md:w-auto justify-between md:justify-end' : 'justify-end'
      }`}
    >
      <div
        role="group"
        aria-label="Text size"
        className="inline-flex items-center rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface p-xs gap-xs max-w-full"
      >
        {TEXT_SIZES.map((item) => {
          const active = textSize === item.pct;
          return (
            <button
              key={item.pct}
              type="button"
              onClick={() => setTextSize(item.pct)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center min-h-12 min-w-12 px-sm rounded font-label ${item.tokenClass} transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-blue-900 text-paper'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={toggleHighContrast}
        aria-pressed={highContrast}
        className={`inline-flex items-center justify-center gap-xs min-h-12 min-w-12 px-sm sm:px-md py-sm rounded border font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
          highContrast
            ? 'border-blue-900 bg-blue-900 text-paper'
            : 'border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-alt dark:hover:bg-dark-surface-alt'
        }`}
      >
        <span className="material-symbols-outlined text-[20px] leading-none" aria-hidden="true">
          contrast
        </span>
        <span>Contrast</span>
      </button>
    </div>
  );
}
