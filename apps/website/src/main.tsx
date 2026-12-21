import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { AppSkeleton } from "./components/AppSkeleton.tsx";
import "./style.css";

// The app (motion, curriculum, planner) loads on its own so the skeleton paints first.
// The career is chosen first: modules of the app read its curriculum when they load.
const App = lazy(async () => {
  const { loadCareer } = await import("./career.ts");
  await loadCareer();
  const module = await import("./App.tsx");
  return { default: module.App };
});

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Suspense fallback={<AppSkeleton />}>
      <App />
    </Suspense>
  </StrictMode>,
);
