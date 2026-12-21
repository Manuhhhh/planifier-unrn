import { useState } from "react";
import { GUIDE_STEPS } from "../guideSteps.ts";
import { GuideOverlay } from "./GuideOverlay.tsx";
import { HelpCircle } from "./icons.tsx";
import { Button } from "./ui.tsx";

/** Help button next to Preferencias: a short tour over the real page. Never opens by itself. */
export function HelpGuide({ onStart }: { onStart: () => void }) {
  const [touring, setTouring] = useState(false);
  return (
    <>
      <Button
        variant="cloth"
        aria-haspopup="dialog"
        aria-expanded={touring}
        onClick={() => {
          // The steps point at parts of the building view.
          onStart();
          setTouring(true);
        }}
      >
        <HelpCircle />
        <span className="max-sm:sr-only">Guía</span>
      </Button>
      {touring && <GuideOverlay steps={GUIDE_STEPS} onExit={() => setTouring(false)} />}
    </>
  );
}
