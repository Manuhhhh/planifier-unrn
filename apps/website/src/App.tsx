import { MotionConfig } from "motion/react";
import { Suspense, lazy, useState } from "react";
import { careerTitle } from "./career.ts";
import { Board } from "./components/Board.tsx";
import { ConfirmProvider } from "./components/Confirm.tsx";
import { CourseList } from "./components/CourseList.tsx";
import { DragProvider } from "./components/Drag.tsx";
import { Header } from "./components/Header.tsx";
import { HelpGuide } from "./components/HelpGuide.tsx";
import { LoadBoundary } from "./components/LoadBoundary.tsx";
import { MobileNotice } from "./components/MobileNotice.tsx";
import { PaneSwitch } from "./components/PaneSwitch.tsx";
import type { Pane } from "./components/PaneSwitch.tsx";
import { PlanBar } from "./components/PlanBar.tsx";
import { PreferencesMenu } from "./components/PreferencesMenu.tsx";
import { TraceProvider } from "./components/Trace.tsx";
import { TraceBar } from "./components/TraceBar.tsx";
import { ViewSwitch } from "./components/ViewSwitch.tsx";
import type { View } from "./components/ViewSwitch.tsx";
import { Folder } from "./components/icons.tsx";
import { Button, Skeleton, listPaneClass, shellClass, workClass } from "./components/ui.tsx";
import { useNarrowScreen } from "./hooks/useNarrowScreen.ts";
import { usePlans } from "./hooks/usePlans.ts";
import { usePreferences } from "./hooks/usePreferences.ts";

// The graph and its exports carry their own copy of the font: loaded only when asked for.
const PlanGraph = lazy(async () => {
  const module = await import("./components/PlanGraph.tsx");
  return { default: module.PlanGraph };
});

export function App() {
  const { plans, plan, update, select, add, remove } = usePlans();
  const { preferences, setPreferences } = usePreferences();
  const [query, setQuery] = useState("");
  const [onlyEnabled, setOnlyEnabled] = useState(true);
  const [view, setView] = useState<View>("edit");
  // Only a phone shows one panel at a time; wider screens show both.
  const [pane, setPane] = useState<Pane>("courses");
  const narrow = useNarrowScreen();

  return (
    <MotionConfig reducedMotion={preferences.animations ? "user" : "always"}>
      <ConfirmProvider>
        <TraceProvider plan={plan}>
          <DragProvider plan={plan} onChange={update}>
            <div className={shellClass}>
              <Header title={<p className="min-w-0 truncate text-cloth-muted">{careerTitle()}</p>}>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="cloth" onClick={() => (location.hash = "")}>
                    <Folder />
                    <span className="max-sm:sr-only">Mis planes</span>
                  </Button>
                  <HelpGuide onStart={() => setView("edit")} />
                  <PreferencesMenu preferences={preferences} onChange={setPreferences} />
                </div>
              </Header>
              <MobileNotice />
              <PlanBar
                plans={plans}
                plan={plan}
                onSelect={select}
                onAdd={add}
                onChange={update}
                onRemove={remove}
              >
                <ViewSwitch view={view} onChange={setView} />
              </PlanBar>

              {view === "graph" ? (
                <main className="min-h-0 flex-1">
                  <LoadBoundary>
                    <Suspense fallback={<Skeleton className="m-6 h-64" />}>
                      <PlanGraph plan={plan} />
                    </Suspense>
                  </LoadBoundary>
                </main>
              ) : (
                <main className={workClass}>
                  <PaneSwitch
                    pane={pane}
                    planned={plan.approved.length + plan.terms.flat().length}
                    onChange={setPane}
                  />
                  <section
                    aria-label="Materias"
                    className={`${listPaneClass} ${pane === "courses" ? "" : "max-md:hidden"}`}
                  >
                    <CourseList
                      plan={plan}
                      query={query}
                      onlyEnabled={onlyEnabled}
                      onQueryChange={setQuery}
                      onOnlyEnabledChange={setOnlyEnabled}
                      onChange={update}
                    />
                  </section>
                  <section
                    aria-label="Tu plan"
                    data-guide="board"
                    className={`flex min-h-0 min-w-0 flex-col ${pane === "plan" ? "" : "max-md:hidden"}`}
                  >
                    <Board
                      plan={plan}
                      onChange={update}
                      onPick={() => {
                        if (narrow) setPane("courses");
                      }}
                    />
                    <TraceBar plan={plan} />
                  </section>
                </main>
              )}
            </div>
          </DragProvider>
        </TraceProvider>
      </ConfirmProvider>
    </MotionConfig>
  );
}
