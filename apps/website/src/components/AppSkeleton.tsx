import {
  Skeleton,
  columnWidthClass,
  headerClass,
  listPaneClass,
  planBarClass,
  shellClass,
  workClass,
} from "./ui.tsx";

/** Placeholder with the same frame as `App`, shown while the app code loads. */
export function AppSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando el planificador"
      className={shellClass}
    >
      <header className={headerClass}>
        <p className="text-lg font-semibold">Planificador de cursada</p>
      </header>
      <div className={planBarClass}>
        <Skeleton className="my-auto h-5 w-20" />
        <Skeleton className="my-auto h-8 w-40" />
      </div>
      <div className={workClass}>
        <div className={`${listPaneClass} flex flex-col gap-4 p-6`}>
          <Skeleton className="h-9" />
          <Skeleton className="h-10" />
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="h-12" />
          ))}
        </div>
        <div className="flex gap-6 overflow-hidden p-6 max-md:hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className={`${columnWidthClass} border border-line bg-sheet p-3`}>
              <Skeleton className="h-10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
