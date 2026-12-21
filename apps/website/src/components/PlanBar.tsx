import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { clearPlan, emptyPlan } from "planner";
import type { StudyPlan } from "planner";
import { CURRICULUM } from "../career.ts";
import { plural } from "../courses.ts";
import { downloadText } from "../download.ts";
import { MAX_PLAN_FILE_BYTES, parsePlanFile, planFileName, serializePlan } from "../planFile.ts";
import { defaultStart, newId } from "../storage.ts";
import { useConfirm } from "./Confirm.tsx";
import { Menu } from "./Menu.tsx";
import { ChevronDown, Close, Copy, Download, Eraser, Pencil, Plus, Upload } from "./icons.tsx";
import { fieldClass, planBarClass } from "./ui.tsx";

interface Props {
  plans: StudyPlan[];
  plan: StudyPlan;
  onSelect: (id: string) => void;
  onAdd: (plan: StudyPlan) => void;
  onChange: (plan: StudyPlan) => void;
  onRemove: (id: string) => void;
  /** Shown at the right end: the view switch. */
  children: ReactNode;
}

type Notice = { text: string; failed: boolean };

/** The student's plans as tabs, and everything that is done to a plan as a whole. */
export function PlanBar({ plans, plan, onSelect, onAdd, onChange, onRemove, children }: Props) {
  const confirm = useConfirm();
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<Notice>();
  const [renaming, setRenaming] = useState(false);
  useEffect(() => {
    if (notice === undefined) return;
    const timer = setTimeout(() => setNotice(undefined), 6000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => setRenaming(false), [plan.id]);

  const importFile = async (file: File | undefined) => {
    if (file === undefined) return;
    if (file.size > MAX_PLAN_FILE_BYTES) {
      setNotice({ text: "El archivo es demasiado grande para ser un plan.", failed: true });
      return;
    }
    const result = parsePlanFile(await file.text(), CURRICULUM);
    if (!result.ok) {
      setNotice({ text: result.error, failed: true });
      return;
    }
    onAdd(result.plan);
    const omitted =
      result.dropped > 0
        ? ` Se omitieron ${plural(result.dropped)} que no existen en el plan de estudios.`
        : "";
    setNotice({
      text: `Se importó «${result.plan.name}» como un plan nuevo.${omitted}`,
      failed: false,
    });
  };

  const courseCount = plan.approved.length + plan.terms.flat().length;
  const isEmpty = courseCount === 0 && plan.terms.length === 1;

  const rename = (value: string) => {
    setRenaming(false);
    const name = value.trim();
    if (name && name !== plan.name) onChange({ ...plan, name });
  };

  const items = [
    { label: "Cambiar el nombre", icon: <Pencil />, onSelect: () => setRenaming(true) },
    {
      label: "Duplicar",
      icon: <Copy />,
      onSelect: () =>
        onAdd({
          ...plan,
          id: newId(),
          name: `${plan.name} (copia)`,
          approved: [...plan.approved],
          terms: plan.terms.map((courses) => [...courses]),
        }),
    },
    {
      label: "Guardar en un archivo",
      icon: <Download />,
      onSelect: () => downloadText(planFileName(plan), serializePlan(plan)),
    },
    {
      label: "Abrir desde un archivo",
      icon: <Upload />,
      onSelect: () => fileInput.current?.click(),
    },
    {
      label: "Vaciar el plan",
      icon: <Eraser />,
      disabled: isEmpty,
      onSelect: async () => {
        const confirmed = await confirm({
          title: `¿Vaciar «${plan.name}»?`,
          message:
            courseCount > 0
              ? `Se quitan sus ${plural(courseCount)} y se vuelve al primer cuatrimestre. No se puede deshacer.`
              : "Se quitan los cuatrimestres y se vuelve al primero.",
          confirmLabel: "Vaciar el plan",
        });
        if (confirmed) onChange(clearPlan(plan));
      },
    },
    {
      label: "Eliminar el plan",
      icon: <Close />,
      disabled: plans.length === 1,
      onSelect: async () => {
        const confirmed = await confirm({
          title: `¿Eliminar «${plan.name}»?`,
          message: "Se pierde el plan con todos sus cuatrimestres. No se puede deshacer.",
          confirmLabel: "Eliminar el plan",
        });
        if (confirmed) onRemove(plan.id);
      },
    },
  ];

  return (
    <div className={planBarClass}>
      <nav
        aria-label="Planes"
        className="flex min-w-0 flex-1 items-stretch gap-x-6 max-md:h-12 max-md:basis-full max-md:overflow-x-auto"
      >
        {plans.map((entry) =>
          entry.id === plan.id && renaming ? (
            <input
              key={entry.id}
              ref={(input) => input?.select()}
              type="text"
              maxLength={40}
              defaultValue={plan.name}
              aria-label="Nombre del plan"
              onBlur={(event) => rename(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") setRenaming(false);
              }}
              className={`${fieldClass} my-auto h-9! w-48`}
            />
          ) : (
            <button
              key={entry.id}
              type="button"
              aria-current={entry.id === plan.id}
              title={entry.id === plan.id ? "Doble clic para cambiar el nombre" : undefined}
              onClick={() => onSelect(entry.id)}
              onDoubleClick={() => entry.id === plan.id && setRenaming(true)}
              className={`max-w-56 shrink-0 truncate border-y-3 border-t-transparent -outline-offset-2 ${
                entry.id === plan.id
                  ? "border-b-garnet font-semibold"
                  : "border-b-transparent text-muted hover:border-b-line-strong hover:text-ink"
              }`}
            >
              {entry.name}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onAdd(emptyPlan(newId(), `Plan ${plans.length + 1}`, defaultStart()))}
          className="flex shrink-0 items-center gap-1.5 text-muted -outline-offset-2 hover:text-ink"
        >
          <Plus /> Nuevo plan
        </button>
      </nav>

      <div className="flex items-center gap-3 py-2 max-md:w-full max-md:justify-between">
        <Menu
          items={items}
          data-guide="plan-menu"
          className="inline-flex h-9 items-center gap-2 rounded-control border border-transparent px-3 whitespace-nowrap hover:bg-tint max-md:h-11"
        >
          Opciones del plan <ChevronDown />
        </Menu>
        {children}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        aria-label="Archivo del plan"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void importFile(file);
        }}
      />
      {notice && (
        <p
          role={notice.failed ? "alert" : "status"}
          className={`basis-full pb-3 text-sm ${notice.failed ? "text-ochre" : "text-ok"}`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
