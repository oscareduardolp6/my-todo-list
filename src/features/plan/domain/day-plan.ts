/* "Mi día": el orden que yo le doy a las tareas de UN día.

   Vive aparte de la tarea a propósito: es una lista de ids por día
   (`dayPlans/{día}`), así que acomodar el día nunca toca la tarea ni cambia el
   orden de Hoy, Semana, Próximas o los proyectos. Si una tarea se reagenda,
   se completa o se borra, su id sobrante en la lista simplemente se ignora. */

import type { DateKey } from '../../../shared/domain/dates';
import { effectiveDate, isCompleted } from '../../tasks/domain/task';
import type { Task } from '../../tasks/domain/task';

/** `id` es el día mismo: un documento por día. */
export type DayPlan = {
  readonly id: DateKey;
  /** Ids de tarea en el orden elegido. */
  readonly taskIds: readonly string[];
};

/** Las pendientes que "tocan" ese día (agendada, o límite si no tiene agenda). */
export const tasksOfDay = (tasks: readonly Task[], day: DateKey): Task[] =>
  tasks.filter((t) => !isCompleted(t) && effectiveDate(t) === day);

/** Primero las que ya tienen lugar en `ids`, en ese orden; las nuevas (que
 *  todavía nadie acomodó) van al final, de la más vieja a la más nueva. */
export const applyOrder = (tasks: readonly Task[], ids: readonly string[]): Task[] => {
  const position = new Map(ids.map((id, i) => [id, i]));
  const rank = (t: Task) => position.get(t.id) ?? Number.POSITIVE_INFINITY;
  return [...tasks].sort((a, b) => rank(a) - rank(b) || a.createdAt - b.createdAt || a.id.localeCompare(b.id));
};

/** Mueve el elemento de `from` a `to` (índices de la lista ya sin él). Fuera de rango se acota. */
export const moveItem = <T>(list: readonly T[], from: number, to: number): T[] => {
  if (from < 0 || from >= list.length) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item as T);
  return next;
};
