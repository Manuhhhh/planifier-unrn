import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useNarrowScreen } from "../hooks/useNarrowScreen.ts";
import { Close } from "./icons.tsx";
import { IconButton } from "./ui.tsx";

const KEY = "planifier-unrn:mobile-notice-seen:v1";

function loadSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function saveSeen(): void {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage can be unavailable (private mode, quota); the notice just shows again next time.
  }
}

/**
 * Tells someone on a phone that the site is made for a computer: the graphs and lists are built
 * for a wide screen and look cramped on a small one. Shown until they dismiss it.
 */
export function MobileNotice() {
  const narrow = useNarrowScreen();
  const [seen, setSeen] = useState(loadSeen);

  const dismiss = () => {
    saveSeen();
    setSeen(true);
  };

  return (
    <AnimatePresence initial={false}>
      {narrow && !seen && (
        <motion.div
          role="status"
          data-testid="mobile-notice"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="flex items-start gap-3 border-b border-line bg-ochre-tint px-4 py-3 text-sm">
            <p className="mr-auto">
              <strong className="font-semibold">Este sitio está pensado para computadora.</strong>{" "}
              En el celular funciona, pero más apretado: no se ven todos los cuatrimestres a la vez.
            </p>
            <IconButton aria-label="Cerrar aviso" onClick={dismiss} className="-my-2 -mr-3">
              <Close />
            </IconButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
