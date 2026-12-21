import type { ComponentProps, ReactNode } from "react";

/** Page frame, shared by the app and its loading skeleton so they never drift. */
export const shellClass = "flex min-h-dvh w-full flex-col md:h-dvh";
export const headerClass =
  "on-cloth relative z-30 flex min-h-16 items-center justify-between gap-4 bg-cloth px-4 py-2.5 text-cloth-ink md:px-6";
export const planBarClass =
  "relative z-20 flex min-h-13 flex-wrap items-stretch justify-between gap-x-6 border-b border-line bg-sheet px-4 md:px-6";
export const workClass =
  "flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[21rem_minmax(0,1fr)] lg:grid-cols-[23rem_minmax(0,1fr)]";
export const listPaneClass =
  "min-h-0 min-w-0 bg-sheet md:overflow-y-auto md:border-r md:border-line";
/** Width of one cuatrimestre on the board; a phone stacks them at full width. */
export const columnWidthClass = "w-full md:w-[var(--column,15.5rem)] md:shrink-0";

const fieldBase = "rounded-control border border-line-strong bg-sheet text-ink";
export const fieldClass = `${fieldBase} h-10 px-3 placeholder:text-muted hover:border-ink`;
export const selectClass = `${fieldBase} h-9 pl-3 hover:border-ink`;

/** A pulsing placeholder block; size it with `className` to match the content it stands for. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-tint motion-reduce:animate-none ${className}`}
    />
  );
}

const BUTTON_VARIANTS = {
  default:
    "border-line-strong bg-sheet text-ink enabled:hover:border-ink enabled:hover:bg-tint enabled:active:bg-line",
  primary:
    "border-garnet-fill bg-garnet-fill font-semibold text-garnet-ink enabled:hover:border-garnet-deep enabled:hover:bg-garnet-deep",
  /** Text only, for the actions that sit around the work and not in it. */
  quiet: "border-transparent text-ink enabled:hover:bg-tint enabled:active:bg-line",
  /** On the cloth of the header. */
  cloth: "border-transparent text-cloth-ink enabled:hover:bg-cloth-line",
} as const;

export function Button({
  className = "",
  variant = "default",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof BUTTON_VARIANTS }) {
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-3 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 max-md:h-11 ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function IconButton({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`flex size-8 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-tint hover:text-ink max-md:size-11 ${className}`}
      {...props}
    />
  );
}

/** A few exclusive options side by side, the chosen one filled. */
export function Segmented<Value extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
  ...props
}: {
  label: string;
  options: readonly { value: Value; label: ReactNode; title?: string }[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
  "data-guide"?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex rounded-control border border-line-strong bg-sheet ${className}`}
      {...props}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.title}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`inline-flex h-8.5 flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-3 transition-colors duration-150 max-md:h-10 ${
            value === option.value
              ? "bg-target font-semibold text-cloth-ink"
              : "text-ink hover:bg-tint"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
