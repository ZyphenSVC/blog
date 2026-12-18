import type { ReactNode } from "react";

export function Metrics({ items }: { items: { label: string; value: string; detail: string }[] }) {
  return (
    <dl className="lab-panel lab-metrics">
      {items.map(({ label, value, detail }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          <dd className="metric-detail">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Introduction({ title, children, reset }: {
  title: string; children: ReactNode; reset: () => void;
}) {
  return (
    <header className="lab-introduction">
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
      <button className="lab-reset" type="button" onClick={reset} aria-label="Reset experiment">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v5h5M3 8a7 7 0 1 1 .5 5"/>
        </svg>
        Reset
      </button>
    </header>
  );
}

export function Options<T extends string | number>({ label, choices, value, onChange, format }: {
  label: string; choices: readonly T[]; value: T; onChange: (choice: T) => void;
  format?: (choice: T) => ReactNode;
}) {
  return (
    <fieldset className="lab-options">
      <legend>{label}</legend>
      <div>
        {choices.map(choice => (
          <button key={choice} type="button" aria-pressed={value === choice} onClick={() => onChange(choice)}>
            {format ? format(choice) : choice}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
