import { useMemo, useState } from "react";
import { addDays, getCategory, parseDateKey, sortTasks } from "../lib/calendar";
import Icon from "./Icon";
import TaskForm from "./TaskForm";

const MAX_UPCOMING = 4;

function relativeDay(key, todayKey) {
  if (key === todayKey) return "Hoy";
  if (key === addDays(todayKey, 1)) return "Mañana";
  if (key === addDays(todayKey, -1)) return "Ayer";
  return null;
}

export default function DaySheet({
  dateKey,
  todayKey,
  tasksByDate,
  onSelect,
  onAdd,
  onUpdate,
  onToggle,
  onRemove
}) {
  const [editingId, setEditingId] = useState(null);
  const date = parseDateKey(dateKey);
  const tasks = sortTasks(tasksByDate[dateKey] ?? []);
  const done = tasks.filter((task) => task.completed).length;
  const relative = relativeDay(dateKey, todayKey);

  const upcoming = useMemo(
    () =>
      Object.keys(tasksByDate)
        .filter((key) => key >= todayKey && key !== dateKey)
        .sort()
        .flatMap((key) =>
          sortTasks(tasksByDate[key])
            .filter((task) => !task.completed)
            .map((task) => ({ key, task }))
        )
        .slice(0, MAX_UPCOMING),
    [tasksByDate, todayKey, dateKey]
  );

  return (
    <aside className="sheet" aria-label="Agenda del día">
      <header className={`sheet-header${date.getDay() === 0 ? " is-sunday" : ""}`}>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSelect(addDays(dateKey, -1))}
          aria-label="Día anterior"
        >
          <Icon name="left" />
        </button>
        <h2>
          <span className="sheet-number">{date.getDate()}</span>
          <span className="sheet-date">
            <strong>{date.toLocaleDateString("es-ES", { weekday: "long" })}</strong>
            <span>
              {date.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
            </span>
            {relative ? <span className="sheet-relative">{relative}</span> : null}
          </span>
        </h2>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSelect(addDays(dateKey, 1))}
          aria-label="Día siguiente"
        >
          <Icon name="right" />
        </button>
      </header>

      <div className="sheet-body">
        <section aria-label="Tareas del día">
          {tasks.length === 0 ? (
            <p className="empty-state">Nada apuntado para este día.</p>
          ) : (
            <>
              <p className="progress">
                {done} de {tasks.length} {tasks.length === 1 ? "hecha" : "hechas"}
              </p>
              <ul className="task-list">
                {tasks.map((task) =>
                  task.id === editingId ? (
                    <li key={task.id} className="task-editing">
                      <TaskForm
                        dateKey={dateKey}
                        task={task}
                        onCancel={() => setEditingId(null)}
                        onSubmit={(values, newKey) => {
                          onUpdate(dateKey, newKey, { ...task, ...values });
                          setEditingId(null);
                        }}
                      />
                    </li>
                  ) : (
                    <li key={task.id} className={`task-item cat-${getCategory(task)}`}>
                      <label className="task-content">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggle(dateKey, task.id)}
                        />
                        <span className={task.completed ? "task-text is-done" : "task-text"}>
                          {task.time ? <time>{task.time}</time> : null}
                          {task.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Editar: ${task.text}`}
                        title="Editar"
                        onClick={() => setEditingId(task.id)}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn is-danger"
                        aria-label={`Borrar: ${task.text}`}
                        title="Borrar"
                        onClick={() => onRemove(dateKey, task)}
                      >
                        <Icon name="trash" />
                      </button>
                    </li>
                  )
                )}
              </ul>
            </>
          )}
        </section>

        <TaskForm dateKey={dateKey} onSubmit={(values) => onAdd(dateKey, values)} />

        {upcoming.length > 0 ? (
          <section className="upcoming">
            <h3>Próximas tareas</h3>
            <ul>
              {upcoming.map(({ key, task }) => (
                <li key={task.id}>
                  <button
                    type="button"
                    className={`cat-${getCategory(task)}`}
                    onClick={() => onSelect(key)}
                  >
                    <span className="upcoming-date">
                      {relativeDay(key, todayKey) ??
                        parseDateKey(key).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "short"
                        })}
                    </span>
                    <span className="upcoming-text">{task.text}</span>
                    {task.time ? <time>{task.time}</time> : null}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </aside>
  );
}
