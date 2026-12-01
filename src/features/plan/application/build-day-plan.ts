/* Caso de uso de lectura: las tareas de un día en el orden que yo les di. Pura. */

import type { DateKey } from '../../../shared/domain/dates';
import type { Task } from '../../tasks/domain/task';
import { applyOrder, tasksOfDay } from '../domain/day-plan';
import type { DayPlan } from '../domain/day-plan';

export const getDayPlan = (tasks: readonly Task[], plans: readonly DayPlan[], day: DateKey): Task[] =>
  applyOrder(tasksOfDay(tasks, day), plans.find((p) => p.id === day)?.taskIds ?? []);
