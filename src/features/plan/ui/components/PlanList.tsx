import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import type { Project } from '../../../projects/domain/project';
import { TaskCheckbox } from '../../../tasks/ui/components/TaskRow';
import type { Task } from '../../../tasks/domain/task';
import { moveItem } from '../../domain/day-plan';

export type PlanListProps = {
  /** Ya en el orden elegido. */
  tasks: readonly Task[];
  projectsById: ReadonlyMap<string, Project>;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
  /** El nuevo orden completo (ids de arriba abajo). */
  onReorder: (ids: string[]) => void;
};

/** `target`: cuántas de las otras filas quedan arriba si se suelta ahora. */
type Drag = { id: string; startY: number; dy: number; target: number };

const iconButton =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-faint hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-30';

/** Lista reordenable: se arrastra desde el asa (con el dedo o el mouse) o con
 *  los botones subir/bajar, que también sirven con teclado. Mientras se
 *  arrastra solo se mueve la fila tomada; el orden cambia al soltar. */
export function PlanList({ tasks, projectsById, onToggle, onOpen, onReorder }: PlanListProps) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const [drag, setDrag] = useState<Drag | null>(null);
  const ids = tasks.map((t) => t.id);

  const targetFor = (id: string, clientY: number): number =>
    tasks.reduce((above, t) => {
      const box = t.id === id ? undefined : rows.current.get(t.id)?.getBoundingClientRect();
      return box && box.top + box.height / 2 < clientY ? above + 1 : above;
    }, 0);

  const move = (from: number, to: number) => onReorder(moveItem(ids, from, to));

  const onHandleDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, startY: e.clientY, dy: 0, target: ids.indexOf(id) });
  };
  const onHandleMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag) setDrag({ ...drag, dy: e.clientY - drag.startY, target: targetFor(drag.id, e.clientY) });
  };
  const onHandleUp = () => {
    if (drag) {
      const from = ids.indexOf(drag.id);
      if (from !== drag.target) move(from, drag.target);
    }
    setDrag(null);
  };

  const others = drag ? tasks.filter((t) => t.id !== drag.id) : [];

  return (
    <ul>
      {tasks.map((task, index) => {
        const project = projectsById.get(task.projectId);
        const dragging = drag?.id === task.id;
        const otherIndex = others.findIndex((t) => t.id === task.id);
        // Línea que marca dónde caerá la fila arrastrada.
        const dropAbove = drag !== null && otherIndex === drag.target;
        const dropBelow = drag !== null && otherIndex === others.length - 1 && drag.target === others.length;
        return (
          <li
            key={task.id}
            ref={(el) => {
              if (el) rows.current.set(task.id, el);
              else rows.current.delete(task.id);
            }}
            style={{
              ...(dragging ? { transform: `translateY(${drag.dy}px)` } : null),
              ...(dropAbove ? { boxShadow: 'inset 0 2px 0 0 var(--accent)' } : null),
              ...(dropBelow ? { boxShadow: 'inset 0 -2px 0 0 var(--accent)' } : null),
            }}
            className={`relative flex items-start gap-1.5 border-b border-border py-2.5 ${dragging ? 'z-10 rounded-lg border-transparent bg-surface-2 opacity-90 shadow-lg' : ''}`}
          >
            <button
              type="button"
              aria-label={`Arrastrar: ${task.title}`}
              title="Arrastrar para reordenar"
              onPointerDown={(e) => onHandleDown(e, task.id)}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={() => setDrag(null)}
              className={`${iconButton} touch-none select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              <GripVertical size={16} />
            </button>
            <TaskCheckbox checked={false} priority={task.priority} title={task.title} onToggle={() => onToggle(task)} />
            <button type="button" onClick={() => onOpen(task)} className="min-w-0 flex-1 text-left">
              <p className="text-[15px] leading-snug">{task.title}</p>
              {task.description && <p className="mt-0.5 line-clamp-1 text-sm text-muted">{task.description}</p>}
              {project && (
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />
                  {project.name}
                </span>
              )}
            </button>
            <button type="button" aria-label={`Subir: ${task.title}`} title="Subir" disabled={index === 0} onClick={() => move(index, index - 1)} className={iconButton}>
              <ChevronUp size={16} />
            </button>
            <button type="button" aria-label={`Bajar: ${task.title}`} title="Bajar" disabled={index === tasks.length - 1} onClick={() => move(index, index + 1)} className={iconButton}>
              <ChevronDown size={16} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
