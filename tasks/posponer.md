---
status: pendiente
priority: 1
created: 2026-11-26
implemented:
plan:
---

# Posponer a la siguiente ejecución

Una acción "Posponer" que mueve una tarea recurrente a la siguiente fecha de su serie en la que tiene sentido hacerla. Ejemplo: algo que hago martes y sábados, hoy es jueves y la del martes quedó vencida; al posponerla se va al sábado.

## Problema que resuelve

Cuando se me pasa una tarea periódica, casi siempre la quiero hacer en su siguiente fecha normal, no un día cualquiera. Hoy tengo que abrir el selector de reagendar y calcular a mano cuál es ese día. "Omitir esta vez" no es lo mismo: está dentro del editor, reinicia el contador de reagendadas (se pierde la señal de que la estoy pateando), mueve la fecha límite y, si hoy es día de la serie, salta hasta la siguiente.

## Cómo se vería

- En la hoja de reagendar (deslizar la tarea a la izquierda), una opción **Posponer** que muestra la fecha destino, p. ej. "Posponer · sáb 28 nov". Un toque y listo.
- La fecha destino es la **primera fecha de la serie posterior a la agendada y no anterior a hoy**. Con una tarea de martes y sábados:

| Agendada | Hoy | Se mueve a |
| --- | --- | --- |
| martes (vencida) | jueves | sábado |
| martes (vencida) | sábado | hoy sábado |
| martes (es hoy) | martes | sábado |

- Se comporta como un reagendado: cambia solo la fecha agendada, suma 1 al contador de reagendadas y no toca la fecha límite. No marca nada como hecho.
- Sale el toast de siempre ("Reagendada · …" o "Pospuesta · …") con **Deshacer**.
- Solo aparece en recurrentes de **fecha fija**.
- El caso principal son las tareas periódicas sin fecha límite.

## Alcance

**Dentro:**
- Cálculo de la fecha destino para recurrentes de fecha fija: diarias, semanales (con o sin días elegidos), mensuales y anuales, respetando el intervalo.
- La opción en la hoja de reagendar, con la fecha destino visible.
- Deshacer.

**Fuera (por ahora):**
- Tareas sin repetición y recurrentes "N días después de completarla": no tienen calendario de próximas ejecuciones; se reagendan como hoy.
- Cambiar "Omitir esta vez": se queda igual.
- Posponer varias tareas vencidas de una sola vez.

## Criterios de aceptación

- [ ] Cuando pospongo un jueves una tarea de martes y sábados agendada el martes, entonces queda agendada para el sábado.
- [ ] Cuando la pospongo un sábado estando vencida la del martes, entonces queda agendada para ese mismo sábado.
- [ ] Cuando pospongo el martes la tarea de ese mismo día, entonces queda para el sábado.
- [ ] Cuando pospongo, entonces cambia `scheduledFor`, `rescheduleCount` aumenta en 1, `deadline` no cambia y no se crea ninguna copia completada.
- [ ] Cuando la tarea se repite cada 2 semanas, entonces la fecha destino respeta las semanas que sí tocan.
- [ ] Cuando completo una tarea pospuesta, entonces la siguiente fecha es la que sigue en la serie.
- [ ] Cuando doy Deshacer, entonces la tarea vuelve a su fecha y contador anteriores.
- [ ] Cuando la tarea no se repite o es "después de completarla", entonces no se ofrece Posponer.
- [ ] "Hoy" respeta `dayStartHour`: antes de la hora de arranque sigue contando el día anterior.

## Impacto en la arquitectura

- **Dominio (`tasks`):** función pura en `recurrence.ts` para la fecha destino. Puede reutilizar el cálculo de fecha fija de `nextOccurrence` con el límite `max(scheduledFor, ayer)`, que da la primera fecha `> scheduledFor` y `>= hoy`.
- **Casos de uso / store:** no parece necesitar uno nuevo; la acción existente `rescheduleTask` (vía `updateTask`) ya suma al contador, respeta `deadline` y ofrece Deshacer.
- **UI:** `RescheduleContainer` calcula la opción y `ReschedulePicker` la pinta.
- Sin cambios al modelo de datos ni a `firestore.rules`.
- Tests: la función de dominio directo (los casos de la tabla, intervalo > 1, mensual) y el flujo con `renderApp`.

## Dudas abiertas

- Una recurrente **con** fecha límite, ¿también ofrece Posponer? El caso pensado es sin límite; si se ofrece, el límite no se mueve y la fecha destino podría quedar después de él.
- Una tarea que todavía no toca (agendada a futuro), ¿ofrece Posponer? Con la regla de arriba se iría a la fecha que sigue de la agendada.
- ¿Basta con la hoja de reagendar o también va un botón en el editor, junto a "Omitir esta vez"?
- En mensuales de fin de mes (31 → 28), la serie se calcula desde la fecha agendada actual, así que el día puede quedarse en 28 en adelante. Revisar al planear.
