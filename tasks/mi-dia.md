---
status: implementada
priority: 9
created: 2026-12-01
implemented: 2026-12-01
plan:
---

# Mi día: organizar las tareas de un día a mano

Una pestaña que muestra solo las tareas de un día (hoy por defecto) para acomodarlas en el orden en que pienso hacerlas, sin que ese orden afecte a las demás vistas.

## Problema que resuelve

Todas las vistas ordenan por prioridad, día y antigüedad. Eso no refleja cómo me organizo realmente: "primero esto, luego lo otro" no tiene que ver con la prioridad. Hoy no hay dónde expresar ese orden.

## Cómo se vería

- Pestaña **Mi día** (entre Hoy y Semana; también en la barra inferior móvil).
- Muestra las tareas pendientes del día elegido (fecha agendada, o límite si no tiene agenda). Flechas ‹ › para cambiar de día, botón **Hoy** para volver y un botón de calendario para saltar a una fecha.
- Se reordenan arrastrando el asa de la fila (dedo o mouse) o con los botones subir/bajar (sirven con teclado).
- Las tareas nuevas del día caen al final, de la más vieja a la más nueva.
- Completar una tarea la quita del día; tocar el título abre el editor, como en las demás vistas.

## Alcance

**Dentro:**
- Orden independiente por día, sincronizado como el resto de los datos.
- Funciona en modo demo (`localStorage`).

**Fuera (por ahora):**
- Tareas atrasadas en la vista de hoy (siguen en Hoy; para acomodarlas hay que reagendarlas a hoy).
- Horarios o bloques de tiempo.
- Incluir los órdenes en el respaldo en archivo.

## Criterios de aceptación

- [x] Cuando abro Mi día, entonces veo solo las tareas de hoy, en orden de creación y no por prioridad.
- [x] Cuando muevo una tarea, entonces el orden se conserva al recargar y no cambia el orden de Hoy, Semana, Próximas ni proyectos.
- [x] Cuando cambio de día, entonces cada día tiene su propio orden.
- [x] Cuando una tarea se completa, se reagenda o se borra, entonces desaparece del día sin dejar huecos.

## Impacto en la arquitectura

Feature nueva `plan` (`domain`, `application`, `infrastructure`, `store`, `ui`). El orden no se guarda en la tarea: es un documento por día, `todo/{uid}/dayPlans/{YYYY-MM-DD}` con `taskIds` en orden (cubierto por las reglas existentes de `todo/{uid}/**`). Nuevo puerto `DayPlanRepository` (Firestore, `localStorage` en demo, memoria en test) inyectado en `Deps` y suscrito en `subscribeToData`. Estado: `dayPlans` (datos) y `planDay` (día en pantalla) en el store.

## Dudas abiertas

- ¿Mostrar también las atrasadas cuando el día es hoy?
- ¿Limpiar los documentos de días pasados? Pesan casi nada, por ahora se acumulan.
