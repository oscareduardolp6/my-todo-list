/* `DayPlanRepository` sobre Firestore: un documento por día en
   `todo/{uid}/dayPlans/{YYYY-MM-DD}` con la lista de ids en orden. */

import { onSnapshot, setDoc } from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { isDateKey } from '../../../shared/domain/dates';
import { userCollection, userDoc } from '../../../shared/infrastructure/firestore-collection';
import type { DayPlan } from '../domain/day-plan';
import type { DayPlanRepository } from '../domain/ports';

const COLLECTION = 'dayPlans';

/** `null` si el id del documento no es un día válido. */
export const dayPlanFromDoc = (id: string, data: DocumentData): DayPlan | null =>
  isDateKey(id) ? { id, taskIds: Array.isArray(data.taskIds) ? data.taskIds.filter((v): v is string => typeof v === 'string') : [] } : null;

export const firestoreDayPlanRepository: DayPlanRepository = {
  subscribe: (onData, onError) =>
    onSnapshot(
      userCollection(COLLECTION),
      (snap) => onData(snap.docs.flatMap((d) => dayPlanFromDoc(d.id, d.data()) ?? [])),
      onError,
    ),
  save: (plan) => setDoc(userDoc(COLLECTION, plan.id), { taskIds: [...plan.taskIds] }),
};
