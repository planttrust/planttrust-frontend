import {
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

/** The look of the shared Field input, for selects and text areas. */
export const controlClasses =
  'min-h-12 w-full rounded-control border border-border bg-surface px-4 py-3 text-control text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-invalid:border-red-700';

function Message({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  const message = error ?? hint;
  if (!message) return null;
  return (
    <p id={id} className={`text-caption ${error ? 'text-red-700' : 'text-muted'}`}>
      {message}
    </p>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function SelectField({ label, hint, error, id, children, ...props }: SelectFieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const messageId = `${inputId}-message`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-label">
        {label}
      </label>
      <select
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={controlClasses}
        {...props}
      >
        {children}
      </select>
      <Message id={messageId} error={error} hint={hint} />
    </div>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextAreaField({ label, hint, error, id, ...props }: TextAreaFieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const messageId = `${inputId}-message`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-label">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={controlClasses}
        {...props}
      />
      <Message id={messageId} error={error} hint={hint} />
    </div>
  );
}

const lkrWhole = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 });
const lkrCents = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const hectares = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

/** 2500000 → "LKR 2,500,000"; 2500000.5 → "LKR 2,500,000.50". */
export const formatLkr = (n: number) =>
  `LKR ${(Number.isInteger(n) ? lkrWhole : lkrCents).format(n)}`;
export const formatHectares = (n: number) => `${hectares.format(n)} ha`;
/** "2027-03-31" or an ISO date-time → "31 Mar 2027". */
export const formatDate = (iso: string) =>
  dateFormat.format(new Date(iso.length === 10 ? `${iso}T00:00:00` : iso));

export const DOCUMENT_TYPE_LABELS = {
  LAND_DEED: 'Land deed',
  SURVEY_PLAN: 'Survey plan',
  OTHER: 'Other document',
} as const;

export const STATUS_LABELS = {
  draft: 'Draft',
  open: 'Open for investment',
  funded: 'Funded',
  completed: 'Completed',
} as const;
