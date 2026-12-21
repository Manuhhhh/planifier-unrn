import type { ReactNode } from "react";
import { CareerPicker } from "./CareerPicker.tsx";
import { headerClass } from "./ui.tsx";

/**
 * Two courses joined by the ribbon that marks correlatives on the board. The same drawing is the
 * favicon (public/favicon.svg) and the exported page's mark.
 */
export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="4 5 24 22" className={`shrink-0 ${className}`}>
      <path d="M8 23H12C19 23 13 9 20 9H24" fill="none" stroke="#e88d9b" strokeWidth="4" />
      <path d="M4 19h8v8H4zM20 5h8v8h-8z" fill="currentColor" />
    </svg>
  );
}

/** Top bar of the page: the tool and the career on the left, `children` (help, settings) right. */
export function Header({ children }: { children: ReactNode }) {
  return (
    <header className={headerClass}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1">
        <div className="flex items-center gap-3">
          <BrandMark className="size-7 max-sm:hidden" />
          <h1 className="text-lg font-semibold whitespace-nowrap">Planificador de cursada</h1>
        </div>
        <CareerPicker />
      </div>
      {children}
    </header>
  );
}
