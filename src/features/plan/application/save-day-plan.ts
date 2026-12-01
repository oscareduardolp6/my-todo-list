/* Caso de uso: guardar el orden de un día. Escribe la lista completa de ids
   (los de las tareas visibles), así los ids viejos que ya no aplican se van
   limpiando solos. */

import type { ReaderTaskEither } from 'fp-ts/ReaderTaskEither';
import type { Deps } from '../../../app/dependencies';
import { isDateKey } from '../../../shared/domain/dates';
import type { DateKey } from '../../../shared/domain/dates';
import { validationError } from '../../../shared/domain/errors';
import type { TodoError } from '../../../shared/domain/errors';
import { E, pipe, TE } from '../../../shared/fp';
import { attempt } from '../../../shared/infrastructure/persist';
import type { DayPlan } from '../domain/day-plan';

export const saveDayPlan =
  (day: DateKey, taskIds: readonly string[]): ReaderTaskEither<Deps, TodoError, DayPlan> =>
  (deps) =>
    pipe(
      isDateKey(day) ? E.right<TodoError, DayPlan>({ id: day, taskIds: [...new Set(taskIds)] }) : E.left(validationError('El día no es una fecha válida')),
      TE.fromEither,
      TE.chainFirst((plan) => attempt(() => deps.dayPlanRepository.save(plan))),
    );
