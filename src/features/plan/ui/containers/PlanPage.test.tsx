import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeTask } from '../../../../test/factories';
import { TEST_TODAY, renderApp } from '../../../../test/render-app';

const titlesIn = (list: HTMLElement) =>
  within(list)
    .getAllByRole('listitem')
    .map((li) => li.querySelector('p')?.textContent);

const seed = () => [
  makeTask({ id: 'a', title: 'Correo', priority: 4, scheduledFor: TEST_TODAY, createdAt: 1 }),
  makeTask({ id: 'b', title: 'Reporte', priority: 1, scheduledFor: TEST_TODAY, createdAt: 2 }),
  makeTask({ id: 'c', title: 'Gimnasio', priority: 3, scheduledFor: TEST_TODAY, createdAt: 3 }),
  makeTask({ id: 'm', title: 'De mañana', scheduledFor: '2026-09-30', createdAt: 4 }),
];

describe('Mi día', () => {
  it('muestra las tareas de hoy por defecto, sin importar la prioridad', async () => {
    renderApp({ tasks: seed() }, '#/organizar');

    const list = await screen.findByRole('list');
    expect(titlesIn(list)).toEqual(['Correo', 'Reporte', 'Gimnasio']);
    expect(screen.queryByText('De mañana')).not.toBeInTheDocument();
  });

  it('subir y bajar reordena y guarda el orden aparte, sin tocar las tareas ni las demás vistas', async () => {
    const user = userEvent.setup();
    const { dayPlanRepository, taskRepository } = renderApp({ tasks: seed() }, '#/organizar');
    const before = taskRepository.snapshot();

    await user.click(await screen.findByRole('button', { name: 'Subir: Gimnasio' }));
    await user.click(screen.getByRole('button', { name: 'Subir: Gimnasio' }));

    await waitFor(() => expect(titlesIn(screen.getByRole('list'))).toEqual(['Gimnasio', 'Correo', 'Reporte']));
    expect(dayPlanRepository.snapshot()).toEqual([{ id: TEST_TODAY, taskIds: ['c', 'a', 'b'] }]);
    expect(taskRepository.snapshot()).toEqual(before);

    // Hoy sigue ordenada por prioridad: Reporte (urgente) primero.
    await user.click(within(screen.getByRole('complementary')).getByRole('button', { name: /^Hoy/ }));
    await waitFor(() => expect(titlesIn(screen.getByRole('list'))[0]).toBe('Reporte'));
  });

  it('respeta un orden ya guardado', async () => {
    renderApp({ tasks: seed(), dayPlans: [{ id: TEST_TODAY, taskIds: ['c', 'b', 'a'] }] }, '#/organizar');
    expect(titlesIn(await screen.findByRole('list'))).toEqual(['Gimnasio', 'Reporte', 'Correo']);
  });

  it('cambia de día con las flechas y cada día tiene su propio orden; "Hoy" regresa', async () => {
    const user = userEvent.setup();
    const tasks = [
      ...seed(),
      makeTask({ id: 'm2', title: 'Otra de mañana', scheduledFor: '2026-09-30', createdAt: 5 }),
    ];
    renderApp({ tasks, dayPlans: [{ id: '2026-09-30', taskIds: ['m2', 'm'] }] }, '#/organizar');

    await user.click(await screen.findByRole('button', { name: 'Día siguiente' }));
    expect(titlesIn(await screen.findByRole('list'))).toEqual(['Otra de mañana', 'De mañana']);

    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Hoy' }));
    expect(titlesIn(await screen.findByRole('list'))).toEqual(['Correo', 'Reporte', 'Gimnasio']);
  });

  it('completar una tarea la quita del día', async () => {
    const user = userEvent.setup();
    renderApp({ tasks: seed() }, '#/organizar');

    await user.click(await screen.findByRole('checkbox', { name: /Completar: Reporte/ }));

    await waitFor(() => expect(titlesIn(screen.getByRole('list'))).toEqual(['Correo', 'Gimnasio']));
  });

  it('un día sin tareas ofrece añadir una para ese día', async () => {
    const user = userEvent.setup();
    renderApp({ tasks: [] }, '#/organizar');

    await user.click(await screen.findByRole('button', { name: 'Día siguiente' }));
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Añadir tarea' }));

    // El selector de día de la página + el campo de fecha del editor recién abierto.
    await waitFor(() => expect(screen.getAllByDisplayValue('2026-09-30')).toHaveLength(2));
  });
});
