import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, hint, children }: FormFieldProps) {
  return (
    <label className="ui-form-field" htmlFor={htmlFor}>
      <span className="ui-form-field__label">{label}</span>
      {children}
      {hint ? <span className="ui-form-field__hint">{hint}</span> : null}
    </label>
  );
}

interface FormGridProps {
  children: ReactNode;
  columns?: 1 | 2;
}

export function FormGrid({ children, columns = 2 }: FormGridProps) {
  return (
    <div className={`ui-form-grid ui-form-grid--cols-${columns}`}>{children}</div>
  );
}

export function FormStack({ children }: { children: ReactNode }) {
  return <div className="ui-form-stack">{children}</div>;
}
