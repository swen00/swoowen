"use client";

import clsx from "clsx";
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

export function FieldLabel({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-medium text-ink-soft tracking-wide">
          {label}
          {required ? <span className="text-red-500 ml-0.5">*</span> : null}
        </span>
        {hint ? <span className="text-[11px] text-ink-muted">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

const baseField =
  "w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

export function Input({
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx(baseField, className)} {...rest} />;
}

export function Textarea({
  className,
  rows = 4,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={clsx(baseField, "leading-relaxed", className)} rows={rows} {...rest} />
  );
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  return (
    <select className={clsx(baseField, "pr-8", className)} {...rest}>
      {children}
    </select>
  );
}
