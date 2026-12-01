/* Acciones de "Mi día". El orden es optimista por naturaleza: el listener del
   repositorio refleja la escritura local al instante, sin esperar al servidor. */

import type { StateCreator } from 'zustand';
import type { DateKey } from '../../../shared/domain/dates';
import type { Deps } from '../../../app/dependencies';
import { runRTE } from '../../../app/run';
import type { AppStore } from '../../../app/store';
import { settle } from '../../../app/store/run-outcome';
import { saveDayPlan } from '../application/save-day-plan';
import type { DayPlan } from '../domain/day-plan';

export type PlanSlice = {
  /** Guarda el orden (ids de tarea, de arriba abajo) de ese día. */
  reorderDay: (day: DateKey, taskIds: readonly string[]) => void;
};

export const createPlanSlice =
  (deps: Deps): StateCreator<AppStore, [], [], PlanSlice> =>
  (_set, get) => ({
    reorderDay: (day, taskIds) => {
      void runRTE(saveDayPlan(day, taskIds), deps).then(settle<DayPlan>(get));
    },
  });
