import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "./ui.tsx";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
}

type Ask = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Ask | null>(null);

interface Request {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

/** Lets any component ask the user to confirm a destructive action in a modal. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);

  const ask = useCallback<Ask>(
    (options) =>
      new Promise((resolve) =>
        setRequest((previous) => {
          previous?.resolve(false);
          return { options, resolve };
        }),
      ),
    [],
  );

  const close = (confirmed: boolean) => {
    request?.resolve(confirmed);
    setRequest(null);
  };

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <AnimatePresence>
        {request && <ConfirmDialog options={request.options} onClose={close} />}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Ask {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error("useConfirm needs a ConfirmProvider");
  return ask;
}

function ConfirmDialog({
  options,
  onClose,
}: {
  options: ConfirmOptions;
  onClose: (confirmed: boolean) => void;
}) {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Two buttons: Tab and Shift+Tab just swap between them, so focus never leaves the dialog.
  const trapFocus = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const target = document.activeElement === cancelRef.current ? confirmRef : cancelRef;
    target.current?.focus();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(var(--scrim)/0.6)] p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onKeyDown={trapFocus}
        className="w-full max-w-md rounded-control bg-sheet p-6 shadow-[0_16px_40px_rgb(8_24_19/0.3)]"
      >
        <h2 id={titleId} className="mb-2 text-lg font-semibold">
          {options.title}
        </h2>
        <p id={messageId} className="mb-6 text-muted">
          {options.message}
        </p>
        <div className="flex justify-end gap-2">
          <Button ref={cancelRef} onClick={() => onClose(false)}>
            Cancelar
          </Button>
          <Button ref={confirmRef} variant="primary" onClick={() => onClose(true)}>
            {options.confirmLabel}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
