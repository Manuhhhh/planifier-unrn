import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDismiss } from "../hooks/useDismiss.ts";

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
}

const MARGIN = 8;

/**
 * A button that opens a list of actions. The list is drawn at the end of the page, so no
 * scrolling container can clip it; it closes on a choice, a press outside, Escape or a scroll.
 */
export function Menu({
  label,
  items,
  children,
  className,
  "data-guide": guide,
}: {
  /** Accessible name of the button, when its content does not say enough. */
  label?: string;
  items: readonly MenuItem[];
  children: ReactNode;
  className?: string;
  "data-guide"?: string;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ left: number; top: number }>();
  const close = () => setOpen(false);
  useDismiss(panel, open, close);

  // Under the button, lined up with its left edge, or moved the least that keeps it on screen.
  useLayoutEffect(() => {
    if (!open || !trigger.current || !panel.current) return setPlace(undefined);
    const button = trigger.current.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = panel.current;
    const below = button.bottom + 4;
    const fits = below + height <= window.innerHeight - MARGIN;
    setPlace({
      left: Math.max(MARGIN, Math.min(button.left, window.innerWidth - width - MARGIN)),
      top: fits ? below : Math.max(MARGIN, button.top - height - 4),
    });
  }, [open]);

  useEffect(() => {
    if (place) panel.current?.querySelector<HTMLElement>("[role=menuitem]:enabled")?.focus();
  }, [place]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" || event.key === "Tab") {
      close();
      trigger.current?.focus();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const entries = [...panel.current!.querySelectorAll<HTMLElement>("[role=menuitem]:enabled")];
    const at = entries.indexOf(document.activeElement as HTMLElement);
    entries[(at + step + entries.length) % entries.length]?.focus();
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-guide={guide}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        // The press that would close an open menu must not reach the page and reopen it.
        onPointerDown={(event) => open && event.stopPropagation()}
        onClick={() => setOpen((value) => !value)}
        className={className}
      >
        {children}
      </button>
      {open &&
        createPortal(
          <div
            ref={panel}
            role="menu"
            aria-label={label}
            onKeyDown={onKeyDown}
            className="fixed z-50 min-w-56 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-sheet py-1 text-ink shadow-[0_8px_24px_rgb(10_25_20/0.18)]"
            style={place ?? { left: 0, top: 0, visibility: "hidden" }}
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  close();
                  trigger.current?.focus({ preventScroll: true });
                  item.onSelect();
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left enabled:hover:bg-tint focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45 max-md:py-3"
              >
                {item.icon && <span className="text-muted">{item.icon}</span>}
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
