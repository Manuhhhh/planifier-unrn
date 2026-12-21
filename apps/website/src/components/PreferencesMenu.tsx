import { useCallback, useId, useRef, useState } from "react";
import { useDismiss } from "../hooks/useDismiss.ts";
import type { Preferences, Theme } from "../preferences.ts";
import { Settings } from "./icons.tsx";
import { Button, Segmented } from "./ui.tsx";

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "Sistema" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];

interface Props {
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
}

export function PreferencesMenu({ preferences, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(root, open, close);

  return (
    <div ref={root} className="relative shrink-0">
      <Button
        variant="cloth"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Settings />
        <span className="max-sm:sr-only">Preferencias</span>
      </Button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Preferencias"
          className="absolute top-full right-0 z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-control border border-line-strong bg-sheet p-5 text-ink shadow-[0_8px_24px_rgb(10_25_20/0.18)]"
        >
          <p className="mb-2 font-semibold">Tema</p>
          <Segmented
            label="Tema"
            options={THEMES}
            value={preferences.theme}
            onChange={(theme) => onChange({ ...preferences, theme })}
            className="mb-5 flex w-full"
          />
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={preferences.animations}
              onChange={(event) => onChange({ ...preferences, animations: event.target.checked })}
              className="size-4.5"
            />
            Mostrar animaciones
          </label>
        </div>
      )}
    </div>
  );
}
