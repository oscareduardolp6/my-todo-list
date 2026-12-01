import type { Unsubscribe } from '../../../shared/domain/ports';
import type { DayPlan } from './day-plan';

/** Repositorio de los órdenes por día. Mismo contrato de tiempo real que el de tareas. */
export type DayPlanRepository = {
  subscribe: (onData: (plans: DayPlan[]) => void, onError: (cause: unknown) => void) => Unsubscribe;
  save: (plan: DayPlan) => Promise<void>;
};
