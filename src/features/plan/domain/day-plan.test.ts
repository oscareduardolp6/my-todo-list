import { makeTask } from '../../../test/factories';
import { getDayPlan } from '../application/build-day-plan';
import { applyOrder, moveItem, tasksOfDay } from './day-plan';

const DAY = '2026-09-29';

describe('tasksOfDay', () => {
  it('solo las pendientes que tocan ese día (agendada, o límite si no tiene agenda)', () => {
    const tasks = [
      makeTask({ id: 'a', scheduledFor: DAY }),
      makeTask({ id: 'b', scheduledFor: null, deadline: DAY }),
      makeTask({ id: 'c', scheduledFor: '2026-09-30', deadline: DAY }),
      makeTask({ id: 'd', scheduledFor: DAY, completedAt: 5, completedOn: DAY }),
      makeTask({ id: 'e', scheduledFor: '2026-09-28' }),
    ];
    expect(tasksOfDay(tasks, DAY).map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('applyOrder', () => {
  it('respeta el orden elegido, sin importar prioridad', () => {
    const tasks = [makeTask({ id: 'a', priority: 1 }), makeTask({ id: 'b', priority: 4 }), makeTask({ id: 'c', priority: 2 })];
    expect(applyOrder(tasks, ['b', 'c', 'a']).map((t) => t.id)).toEqual(['b', 'c', 'a']);
  });

  it('las que nadie acomodó van al final, de la más vieja a la más nueva', () => {
    const tasks = [
      makeTask({ id: 'nueva', createdAt: 30 }),
      makeTask({ id: 'a', createdAt: 5 }),
      makeTask({ id: 'vieja', createdAt: 10 }),
    ];
    expect(applyOrder(tasks, ['a']).map((t) => t.id)).toEqual(['a', 'vieja', 'nueva']);
  });

  it('ignora ids que ya no existen y no modifica la lista original', () => {
    const tasks = [makeTask({ id: 'a' }), makeTask({ id: 'b' })];
    expect(applyOrder(tasks, ['fantasma', 'b', 'a']).map((t) => t.id)).toEqual(['b', 'a']);
    expect(tasks.map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('moveItem', () => {
  it('mueve hacia abajo y hacia arriba', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });

  it('acota el destino y no hace nada con un origen inválido', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 99)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 1, -5)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
  });
});

describe('getDayPlan', () => {
  it('usa solo el orden guardado de ESE día', () => {
    const tasks = [makeTask({ id: 'a', scheduledFor: DAY }), makeTask({ id: 'b', scheduledFor: DAY })];
    const plans = [{ id: DAY, taskIds: ['b', 'a'] }, { id: '2026-09-30', taskIds: ['a', 'b'] }];
    expect(getDayPlan(tasks, plans, DAY).map((t) => t.id)).toEqual(['b', 'a']);
    expect(getDayPlan(tasks, [], DAY).map((t) => t.id)).toEqual(['a', 'b']);
  });
});
