import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { passwordStrength } from '../lib/validation';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  error?: string;
  hint?: ReactNode;
  onValueChange: (value: string) => void;
  children?: ReactNode;
}

export function TextField({ label, error, hint, onValueChange, children, ...input }: FieldProps) {
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const isPassword = input.type === 'password';

  const control = (
    <input
      {...input}
      id={id}
      className="input"
      type={isPassword && reveal ? 'text' : input.type}
      aria-invalid={error ? 'true' : 'false'}
      aria-describedby={`${id}-error`}
      onChange={(e) => onValueChange(e.target.value)}
    />
  );

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {isPassword ? (
        <div className="pw-wrap">
          {control}
          <button
            type="button"
            className="pw-toggle"
            aria-label={reveal ? 'Hide password' : 'Show password'}
            onClick={() => setReveal((v) => !v)}
          >
            {reveal ? 'Hide' : 'Show'}
          </button>
        </div>
      ) : (
        control
      )}
      {children}
      {hint && <div className="hint">{hint}</div>}
      <div className="field-error" id={`${id}-error`} role="alert">
        {error}
      </div>
    </div>
  );
}

export function TextAreaField({
  label,
  error,
  value,
  onValueChange,
  ...rest
}: {
  label: string;
  error?: string;
  value: string;
  onValueChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea
        {...rest}
        id={id}
        className="textarea"
        value={value}
        aria-invalid={error ? 'true' : 'false'}
        onChange={(e) => onValueChange(e.target.value)}
      />
      <div className="field-error" role="alert">
        {error}
      </div>
    </div>
  );
}

export function SelectField({
  label,
  value,
  onValueChange,
  options,
  error,
  disabled,
}: {
  label: string;
  value: string;
  onValueChange: (v: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className="input"
        value={value}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        onChange={(e) => onValueChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="field-error" role="alert">
        {error}
      </div>
    </div>
  );
}

const STRENGTH_COLORS = [
  'var(--danger)',
  'var(--danger)',
  'var(--warning)',
  'var(--success)',
  'var(--success)',
];

export function StrengthMeter({ password }: { password: string }) {
  const score = passwordStrength(password);
  return (
    <div className="meter" aria-hidden="true">
      <i
        style={{
          width: password ? `${Math.max(1, score) * 25}%` : 0,
          background: STRENGTH_COLORS[score],
        }}
      />
    </div>
  );
}

export function SubmitButton({
  busy,
  children,
  className = 'btn btn-primary',
}: {
  busy: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button type="submit" className={className} disabled={busy}>
      {busy ? (
        <>
          <span className="spinner" aria-hidden="true" /> Please wait
        </>
      ) : (
        children
      )}
    </button>
  );
}
