import { MotionConfig } from "motion/react";
import { useRef, useState } from "react";
import { emptyPlan, termOf } from "planner";
import type { Career, Level, Sede, StudyPlan } from "planner";
import { CATALOG, SISTEMAS_ID, careerTitle, coursesOf, openCareer } from "./career.ts";
import { LEVELS, SEDES, searchCareers } from "./careerSearch.ts";
import { ConfirmProvider, useConfirm } from "./components/Confirm.tsx";
import { Header } from "./components/Header.tsx";
import { Menu } from "./components/Menu.tsx";
import { PreferencesMenu } from "./components/PreferencesMenu.tsx";
import { ArrowRight, Close, Copy, Download, More, Pencil, Upload } from "./components/icons.tsx";
import { Button, fieldClass, selectClass, shellClass } from "./components/ui.tsx";
import { downloadText } from "./download.ts";
import { usePreferences } from "./hooks/usePreferences.ts";
import {
  MAX_PLAN_FILE_BYTES,
  careerOfFile,
  parsePlanFile,
  planFileName,
  serializePlan,
} from "./planFile.ts";
import { readRecentCareers, rememberCareer } from "./recentCareers.ts";
import { addPlan, defaultStart, duplicatePlan, newId, readStore, writeStore } from "./storage.ts";
import type { Store } from "./storage.ts";

interface Shelf {
  career: Career;
  store: Store;
}

const readShelves = (): Shelf[] =>
  CATALOG.flatMap((career) => {
    const store = career.courses > 0 ? readStore(career.id) : undefined;
    return store ? [{ career, store }] : [];
  });

/** Home screen: the plans already made, and a new one from its sede and career. */
export function Home() {
  const { preferences, setPreferences } = usePreferences();
  const [shelves, setShelves] = useState(readShelves);

  const write = (career: Career, store: Store) => {
    writeStore(career.id, store);
    setShelves(readShelves());
  };

  return (
    <MotionConfig reducedMotion={preferences.animations ? "user" : "always"}>
      <ConfirmProvider>
        <div className={shellClass}>
          <Header>
            <PreferencesMenu preferences={preferences} onChange={setPreferences} />
          </Header>
          <main
            className={`min-h-0 flex-1 ${
              shelves.length > 0 ? "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : "bg-sheet"
            }`}
          >
            {shelves.length > 0 && <MyPlans shelves={shelves} onWrite={write} />}
            <NewPlan first={shelves.length === 0} />
          </main>
        </div>
      </ConfirmProvider>
    </MotionConfig>
  );
}

/** Every plan saved in this browser, by career, with what can be done to each. */
function MyPlans({
  shelves,
  onWrite,
}: {
  shelves: Shelf[];
  onWrite: (career: Career, store: Store) => void;
}) {
  return (
    <section
      aria-labelledby="plans-title"
      className="min-h-0 border-line px-4 py-8 max-lg:border-b md:px-10 lg:overflow-y-auto lg:border-r"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="plans-title" className="text-2xl font-semibold">
          Mis planes
        </h2>
        <OpenFile />
      </div>
      {shelves.map(({ career, store }) => (
        <section key={career.id} className="mb-8">
          <h3 className="mb-2 font-semibold text-muted">{careerTitle(career)}</h3>
          <ul className="border border-line bg-sheet">
            {store.plans.map((plan) => (
              <PlanRow
                key={plan.id}
                plan={plan}
                career={career}
                onOpen={() => {
                  onWrite(career, { ...store, selectedId: plan.id });
                  openCareer(career.id);
                }}
                onChange={(plans) =>
                  onWrite(career, {
                    plans,
                    selectedId: plans.some((entry) => entry.id === store.selectedId)
                      ? store.selectedId
                      : (plans[0]?.id ?? ""),
                  })
                }
                plans={store.plans}
              />
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function PlanRow({
  plan,
  plans,
  career,
  onOpen,
  onChange,
}: {
  plan: StudyPlan;
  plans: StudyPlan[];
  career: Career;
  onOpen: () => void;
  /** Receives the career's plans as they are left. */
  onChange: (plans: StudyPlan[]) => void;
}) {
  const confirm = useConfirm();
  const [renaming, setRenaming] = useState(false);
  const planned = plan.approved.length + plan.terms.flat().length;
  const ends = termOf(plan, plan.terms.length - 1).year;
  const years = ends === plan.startYear ? `${ends}` : `${plan.startYear} a ${ends}`;

  const rename = (value: string) => {
    setRenaming(false);
    const name = value.trim();
    if (name && name !== plan.name) {
      onChange(plans.map((entry) => (entry.id === plan.id ? { ...entry, name } : entry)));
    }
  };

  const items = [
    { label: "Cambiar el nombre", icon: <Pencil />, onSelect: () => setRenaming(true) },
    {
      label: "Duplicar",
      icon: <Copy />,
      onSelect: () => onChange([...plans, duplicatePlan(plan)]),
    },
    {
      label: "Guardar en un archivo",
      icon: <Download />,
      onSelect: () => downloadText(planFileName(plan), serializePlan(plan, career.id)),
    },
    {
      label: "Eliminar",
      icon: <Close />,
      onSelect: async () => {
        const confirmed = await confirm({
          title: `¿Eliminar «${plan.name}»?`,
          message: "Se pierde el plan con todos sus cuatrimestres. No se puede deshacer.",
          confirmLabel: "Eliminar el plan",
        });
        if (confirmed) onChange(plans.filter((entry) => entry.id !== plan.id));
      },
    },
  ];

  return (
    <li className="flex items-center border-b border-line pr-2 last:border-b-0">
      {renaming ? (
        <div className="min-w-0 flex-1 px-4 py-3.5">
          <input
            ref={(input) => input?.focus()}
            type="text"
            maxLength={40}
            defaultValue={plan.name}
            aria-label="Nombre del plan"
            onFocus={(event) => event.target.select()}
            onBlur={(event) => rename(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") setRenaming(false);
            }}
            className={`${fieldClass} w-full`}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          className="min-w-0 flex-1 px-4 py-3.5 text-left -outline-offset-2 hover:bg-tint"
        >
          <span className="block truncate text-lg leading-snug font-semibold">{plan.name}</span>
          <span className="block text-sm text-muted">
            {planned} de {career.courses} materias, {years}
          </span>
        </button>
      )}
      <Menu
        label={`Opciones de ${plan.name}`}
        items={items}
        className="ml-1 flex size-9 shrink-0 items-center justify-center rounded-control text-muted hover:bg-tint hover:text-ink max-md:size-11"
      >
        <More />
      </Menu>
    </li>
  );
}

/** Opens a plan saved in a file, whatever its career. */
function OpenFile() {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();

  const open = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_PLAN_FILE_BYTES) {
      setError("El archivo es demasiado grande para ser un plan.");
      return;
    }
    const text = await file.text();
    const career = CATALOG.find((entry) => entry.id === careerOfFile(text) && entry.courses > 0);
    if (!career) {
      setError("El archivo no es un plan exportado válido.");
      return;
    }
    const result = parsePlanFile(text, await coursesOf(career.id), career.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    addPlan(career.id, result.plan);
    openCareer(career.id);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => input.current?.click()}>
        <Upload /> Abrir desde un archivo
      </Button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Archivo del plan"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void open(file);
        }}
      />
      {error && (
        <p role="alert" className="text-sm text-ochre">
          {error}
        </p>
      )}
    </div>
  );
}

/** Choosing a career is all it takes: the plan opens right away, and the rest is set on it. */
function NewPlan({ first }: { first: boolean }) {
  const [sede, setSede] = useState<Sede | "all">("all");
  const [query, setQuery] = useState("");
  const found = searchCareers(CATALOG, query, sede);
  const ready = found.filter((career) => career.courses > 0);
  const missing = found.filter((career) => career.courses === 0);

  // Read once: choosing a career leaves this screen.
  const [recentIds] = useState(readRecentCareers);
  const recent = recentIds.flatMap((id) => ready.find((career) => career.id === id) ?? []);

  const create = (career: Career) => {
    rememberCareer(career.id);
    const count = readStore(career.id)?.plans.length ?? 0;
    addPlan(career.id, emptyPlan(newId(), `Plan ${count + 1}`, defaultStart()));
    openCareer(career.id);
  };

  return (
    <section
      aria-labelledby="new-title"
      className={`flex min-h-0 flex-col bg-sheet lg:overflow-y-auto ${first ? "mx-auto w-full max-w-3xl" : ""}`}
    >
      <div className="z-10 border-b border-line bg-sheet px-4 pt-8 pb-5 md:px-10 lg:sticky lg:top-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="new-title" className="text-2xl font-semibold">
            Crear un plan
          </h2>
          {first && <OpenFile />}
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Sede</span>
            <select
              value={sede}
              onChange={(event) => setSede(event.target.value as Sede | "all")}
              className={`${selectClass} h-10! w-full max-md:h-11!`}
            >
              <option value="all">Todas las sedes</option>
              {Object.entries(SEDES).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Carrera</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre"
              className={`${fieldClass} w-full max-md:h-11`}
            />
          </label>
        </div>
      </div>

      <div className="pb-10">
        <p role="status" className="px-4 pt-5 text-muted md:px-10">
          {ready.length === 0
            ? "Ninguna carrera con plan de estudios cargado coincide con la búsqueda."
            : "Elegí tu carrera para empezar el plan."}
        </p>
        {recent.length > 0 && <CareerGroup title="Recientes" careers={recent} onChoose={create} />}
        {(Object.keys(LEVELS) as Level[]).map((level) => {
          const careers = ready.filter(
            (career) => career.level === level && !recent.includes(career),
          );
          if (careers.length === 0) return null;
          return (
            <CareerGroup key={level} title={LEVELS[level]} careers={careers} onChoose={create} />
          );
        })}
        {missing.length > 0 && (
          <section className="px-4 pt-8 md:px-10">
            <h3 className="mb-1.5 text-lg font-semibold">Todavía sin plan de estudios cargado</h3>
            <ul className="text-sm text-muted md:columns-2 md:gap-x-8">
              {missing.map((career) => (
                <li key={career.id} className="break-inside-avoid py-1">
                  {career.name}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}

function CareerGroup({
  title,
  careers,
  onChoose,
}: {
  title: string;
  careers: Career[];
  onChoose: (career: Career) => void;
}) {
  return (
    <section>
      <h3 className="px-4 pt-6 pb-1.5 text-lg font-semibold md:px-10">{title}</h3>
      <ul>
        {careers.map((career) => (
          <li key={career.id}>
            <button
              type="button"
              onClick={() => onChoose(career)}
              className="group flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left -outline-offset-2 hover:bg-tint md:px-10"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{career.name}</span>
                <span className="block text-sm text-muted">
                  {career.sedes.map((entry) => SEDES[entry]).join(", ")} · {career.courses} materias
                  {career.id !== SISTEMAS_ID &&
                    (career.correlatives
                      ? " · correlativas sin revisar"
                      : " · sin correlativas cargadas")}
                </span>
              </span>
              <ArrowRight className="size-5 text-line-strong group-hover:text-garnet group-focus-visible:text-garnet" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
