import type { ReactNode } from "react";
import { headerClass } from "./ui.tsx";

/**
 * A serif P inside a book-plate rule. The same drawing is the favicon (public/favicon.svg) and the
 * exported page's mark.
 */
export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="4 4 24 24" className={`shrink-0 ${className}`}>
      <path d="M4.5 4.5h23v23h-23z" fill="none" stroke="currentColor" />
      <path
        d="M9 8h9c4 0 6 2.2 6 5.2s-2.2 5.4-6.4 5.4h-2.1V23H18v1.5H9V23h2.2V9.5H9zM15.5 9.5v7.6h1.8c1.8 0 2.6-1.5 2.6-3.8s-.9-3.8-2.8-3.8z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Top bar of every screen: the tool, what is open (`title`) and, at the right, `children`. */
export function Header({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <header className={headerClass}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1">
        <div className="flex items-center gap-3">
          <BrandMark className="size-7 max-sm:hidden" />
          <h1 className="text-lg font-semibold whitespace-nowrap">Planificador de cursada</h1>
        </div>
        {title}
      </div>
      {children}
    </header>
  );
}
