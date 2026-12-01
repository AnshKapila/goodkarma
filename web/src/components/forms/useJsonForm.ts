"use client";

import { useState } from "react";
import type { FieldErrors } from "@/lib/validation";

type Values = Record<string, string>;

/**
 * Submit a form as JSON with client-side validation and inline errors.
 * Server errors with a `field` are shown under that field; others above the button.
 * By default `submitting` stays true after success, so the button stays disabled while
 * the page navigates away; pass `stayOnPage` for forms that remain on screen.
 */
export function useJsonForm<T = unknown>({
  url,
  validate,
  onSuccess,
  stayOnPage = false,
}: {
  url: string;
  stayOnPage?: boolean;
  validate?: (values: Values) => FieldErrors;
  onSuccess: (data: T, values: Values, form: HTMLFormElement) => void | Promise<void>;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const values: Values = Object.fromEntries(Array.from(new FormData(form), ([k, v]) => [k, String(v)]));

    setFormError(null);
    const invalid = validate?.(values) ?? {};
    if (Object.keys(invalid).length > 0) {
      setErrors(invalid);
      focusFirstInvalid(form);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = typeof data.error === "string" ? data.error : "Something went wrong. Please try again.";
        if (typeof data.field === "string" && form.elements.namedItem(data.field)) {
          setErrors({ [data.field]: message });
          focusFirstInvalid(form);
        } else {
          setFormError(message);
        }
        setSubmitting(false);
        return;
      }
      await onSuccess(data as T, values, form);
      if (stayOnPage) setSubmitting(false);
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  /** Clear a field's error as soon as the shopper edits it. */
  function onChange(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name;
    if (name && errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  return { errors, formError, submitting, onSubmit, onChange };
}

function focusFirstInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
