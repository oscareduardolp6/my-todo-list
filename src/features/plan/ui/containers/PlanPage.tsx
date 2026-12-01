import { useEffect, useMemo, useRef } from 'react';
import { CalendarCheck, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../../../app/store-context';
import { addDays, formatDayHeading, isDateKey } from '../../../../shared/domain/dates';
import { EmptyState } from '../../../../shared/ui/EmptyState';
import { PageHeader } from '../../../../shared/ui/PageHeader';
import { useTaskList } from '../../../tasks/ui/containers/useTaskList';
import { getDayPlan } from '../../application/build-day-plan';
import { PlanList } from '../components/PlanList';

/** "Mi día": las tareas de un solo día, en el orden que yo les doy. Por defecto
 *  es hoy; las flechas o el calendario cambian de día. El orden vive aparte de
 *  las tareas, así que las demás vistas no se enteran. */
export function PlanPage() {
  const { tasks, loaded, today, projectsById, toggle, open, add } = useTaskList();
  const dayPlans = useAppStore((s) => s.dayPlans);
  const planDay = useAppStore((s) => s.planDay);
  const setPlanDay = useAppStore((s) => s.setPlanDay);
  const reorderDay = useAppStore((s) => s.reorderDay);

  const picker = useRef<HTMLInputElement>(null);
  const day = planDay ?? today;
  const ordered = useMemo(() => getDayPlan(tasks, dayPlans, day), [tasks, dayPlans, day]);

  // Al salir de la vista, la próxima vez vuelve a abrir en hoy.
  useEffect(() => () => setPlanDay(null), [setPlanDay]);

  const go = (target: string) => setPlanDay(target === today ? null : target);
  const navButton = 'rounded-lg border border-border p-2 text-muted hover:bg-surface-2';

  return (
    <div>
      <PageHeader
        title="Mi día"
        subtitle={formatDayHeading(day, today)}
        actions={
          <>
            <button type="button" aria-label="Día anterior" onClick={() => go(addDays(day, -1))} className={navButton}>
              <ChevronLeft size={16} />
            </button>
            {day !== today && (
              <button type="button" onClick={() => go(today)} className="rounded-lg border border-border px-3 py-2 text-xs text-muted hover:bg-surface-2">
                Hoy
              </button>
            )}
            <button type="button" aria-label="Día siguiente" onClick={() => go(addDays(day, 1))} className={navButton}>
              <ChevronRight size={16} />
            </button>
            <div className="relative">
              <button type="button" aria-label="Elegir día" title="Elegir día" onClick={() => picker.current?.showPicker?.()} className={navButton}>
                <CalendarDays size={16} />
              </button>
              {/* Selector nativo oculto debajo del botón: solo aporta el calendario. */}
              <input
                ref={picker}
                type="date"
                value={day}
                tabIndex={-1}
                aria-hidden
                onChange={(e) => isDateKey(e.target.value) && go(e.target.value)}
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          </>
        }
      />
      {ordered.length > 0 && (
        <>
          <p className="mb-2 text-xs text-faint">Arrastra desde el asa (o usa las flechas) para acomodar tu día. Este orden solo se ve aquí.</p>
          <PlanList tasks={ordered} projectsById={projectsById} onToggle={toggle} onOpen={open} onReorder={(ids) => reorderDay(day, ids)} />
        </>
      )}
      {ordered.length === 0 && loaded && (
        <EmptyState
          icon={<CalendarCheck size={40} />}
          title="Nada agendado para este día"
          hint="Añade una tarea y luego acomódala en el orden en que piensas hacerla."
          action={
            <button type="button" onClick={() => add({ scheduledFor: day })} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg">
              Añadir tarea
            </button>
          }
        />
      )}
    </div>
  );
}
