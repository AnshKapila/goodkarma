"use client";

import { useId, useState } from "react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/validation";

export const inputClass =
  "w-full h-12 px-4 rounded-xl border border-border bg-white text-ink placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-marigold/50 focus:border-marigold";
const invalidClass = "border-red-600 focus:ring-red-600/30 focus:border-red-600";

type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  className: string;
};

/** Label + control + inline error/hint. The control gets ids and ARIA wiring via render prop. */
export function FieldShell({
  label,
  error,
  hint,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
  children: (control: ControlProps) => React.ReactNode;
}) {
  const id = useId();
  const messageId = `${id}-msg`;
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      {children({
        id,
        ...(error ? { "aria-invalid": true as const } : {}),
        ...(error || hint ? { "aria-describedby": messageId } : {}),
        className: `${inputClass} ${error ? invalidClass : ""}`,
      })}
      {error ? (
        <p id={messageId} className="text-sm text-red-700">{error}</p>
      ) : hint ? (
        <div id={messageId} className="text-p3 text-muted-foreground">{hint}</div>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "className" | "id"> & {
  label: string;
  name: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
};

export function Field({ label, error, hint, className, ...props }: InputProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(control) => <input {...props} {...control} />}
    </FieldShell>
  );
}

/** Password input with a show/hide toggle and, optionally, a live checklist of the password rules. */
export function PasswordField({ label, error, className, showRules = false, ...props }: InputProps & { showRules?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const rules = showRules ? (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Password requirements">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(value);
        return (
          <li key={r.label} className={`flex items-center gap-1 ${ok ? "text-sage" : ""}`}>
            {ok ? <Check className="w-3.5 h-3.5" aria-hidden /> : <X className="w-3.5 h-3.5 opacity-50" aria-hidden />}
            {r.label}
            <span className="sr-only">{ok ? "(done)" : "(missing)"}</span>
          </li>
        );
      })}
    </ul>
  ) : undefined;

  return (
    <FieldShell label={label} error={error} hint={rules} className={className}>
      {(control) => (
        <div className="relative">
          <input
            {...props}
            {...control}
            className={`${control.className} pr-12`}
            type={visible ? "text" : "password"}
            onChange={(e) => {
              setValue(e.target.value);
              props.onChange?.(e);
            }}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 w-12 flex items-center justify-center text-muted-foreground hover:text-ink"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
          </button>
        </div>
      )}
    </FieldShell>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
      {message}
    </p>
  );
}
