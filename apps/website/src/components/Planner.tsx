import { StrictMode, Suspense, lazy } from "react";
import { AppSkeleton } from "./AppSkeleton.tsx";

// The app (motion, curriculum, planner) loads on its own so the skeleton paints first.
// The career is chosen first: modules of the app read its curriculum when they load. That is also
// why going between the home screen and the planner reloads the page.
const App = lazy(async () => {
  window.addEventListener("hashchange", () => location.reload());
  const { PLAN_HASH, loadCareer } = await import("../career.ts");
  if (location.hash !== PLAN_HASH) return { default: (await import("../Home.tsx")).Home };
  await loadCareer();
  const module = await import("../App.tsx");
  return { default: module.App };
});

export function Planner() {
  return (
    <StrictMode>
      <Suspense fallback={<AppSkeleton />}>
        <App />
      </Suspense>
    </StrictMode>
  );
}
