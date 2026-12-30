'use client';

export interface PaymentMethodOption<T extends string = string> {
  id: T;
  label: string;
  description: string;
  colors: [string, string];
  tag: string;
  /** Extra fee note appended to the row description. */
  fee?: string;
  /** Small note shown next to the title (e.g. "Coming soon"). */
  badge?: string;
  disabled?: boolean;
  /** Marks the cash-on-delivery variant. */
  cash?: { currency: string; note: string };
}

interface Props<T extends string> {
  options: PaymentMethodOption<T>[];
  selected: T | null;
  onSelect: (id: T) => void;
  title: string;
  hint: string;
  holder: string;
  footer?: string;
  dir?: 'rtl' | 'ltr';
  disabled?: boolean;
}

export function PaymentMethodsUltra<T extends string>({
  options,
  selected,
  onSelect,
  title,
  footer,
  dir = 'ltr',
  disabled = false,
}: Props<T>) {
  return (
    <div className="w-full" dir={dir}>
      <h3 className="mb-4 text-base font-semibold text-foreground">{title}</h3>

      <div className="grid gap-3" role="radiogroup" aria-label={title}>
        {options.map((option) => {
          const checked = selected === option.id;
          const isDisabled = disabled || option.disabled;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={option.badge ? `${option.label} (${option.badge})` : option.label}
              disabled={isDisabled}
              onClick={() => {
                if (!isDisabled && option.id !== selected) onSelect(option.id);
              }}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                checked
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card hover:border-primary/50'
              }`}
            >
              <span
                className="flex h-10 w-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-[11px] font-semibold text-foreground"
                aria-hidden="true"
              >
                {option.tag}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-semibold text-foreground">{option.label}</span>
                  {option.badge && (
                    <span className="text-xs font-medium text-muted-foreground">{option.badge}</span>
                  )}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {option.description}
                  {option.fee ? ` · ${option.fee}` : ''}
                </span>
              </span>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  checked ? 'border-primary' : 'border-muted-foreground/40'
                }`}
                aria-hidden="true"
              >
                {checked && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
              </span>
            </button>
          );
        })}
      </div>

      {footer && (
        <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">{footer}</p>
      )}
    </div>
  );
}
