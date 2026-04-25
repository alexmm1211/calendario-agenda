"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "calendar-agenda-tasks";
const DAY_NAMES = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];
const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre"
];

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCalendarDays(currentMonth) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    const date = new Date(year, month, i - startOffset + 1);
    cells.push({
      date,
      key: formatDateKey(date),
      isCurrentMonth: false
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    cells.push({
      date,
      key: formatDateKey(date),
      isCurrentMonth: true
    });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= remaining; i += 1) {
    const date = new Date(year, month + 1, i);
    cells.push({
      date,
      key: formatDateKey(date),
      isCurrentMonth: false
    });
  }

  return cells;
}

function createTask(text) {
  return {
    id: crypto.randomUUID(),
    text,
    completed: false
  };
}

export default function Home() {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState(() => formatDateKey(today));
  const [tasksByDate, setTasksByDate] = useState({});
  const [newTask, setNewTask] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const storedTasks = window.localStorage.getItem(STORAGE_KEY);
      if (storedTasks) {
        setTasksByDate(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error("No se pudieron cargar las tareas guardadas", error);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksByDate));
  }, [isReady, tasksByDate]);

  const calendarDays = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const selectedDate = useMemo(() => {
    const [year, month, day] = selectedDateKey.split("-").map(Number);
    return new Date(year, month - 1, day);
  }, [selectedDateKey]);
  const selectedTasks = tasksByDate[selectedDateKey] ?? [];

  function changeMonth(direction) {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  }

  function handleSelectDay(day) {
    setSelectedDateKey(day.key);
    setCurrentMonth(new Date(day.date.getFullYear(), day.date.getMonth(), 1));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const value = newTask.trim();

    if (!value) {
      return;
    }

    setTasksByDate((prev) => ({
      ...prev,
      [selectedDateKey]: [...(prev[selectedDateKey] ?? []), createTask(value)]
    }));
    setNewTask("");
  }

  function toggleTask(taskId) {
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDateKey]: (prev[selectedDateKey] ?? []).map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    }));
  }

  function removeTask(taskId) {
    const confirmed = window.confirm("¿Seguro que quieres borrar esta tarea?");

    if (!confirmed) {
      return;
    }

    setTasksByDate((prev) => {
      const updatedTasks = (prev[selectedDateKey] ?? []).filter((task) => task.id !== taskId);

      if (updatedTasks.length === 0) {
        const nextState = { ...prev };
        delete nextState[selectedDateKey];
        return nextState;
      }

      return {
        ...prev,
        [selectedDateKey]: updatedTasks
      };
    });
  }

  return (
    <main className="page-shell">
      <section className="calendar-card">
        <div className="calendar-header">
          <div>
            <p className="eyebrow">Agenda local</p>
            <h1>
              {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h1>
          </div>

          <div className="month-controls" aria-label="Cambiar mes">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Mes anterior">
              ←
            </button>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Mes siguiente">
              →
            </button>
          </div>
        </div>

        <div className="weekdays">
          {DAY_NAMES.map((dayName) => (
            <span key={dayName}>{dayName}</span>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarDays.map((day) => {
            const isSelected = day.key === selectedDateKey;
            const isToday = day.key === formatDateKey(today);
            const taskCount = tasksByDate[day.key]?.length ?? 0;

            return (
              <button
                key={day.key}
                type="button"
                className={[
                  "day-cell",
                  day.isCurrentMonth ? "" : "is-muted",
                  isSelected ? "is-selected" : "",
                  isToday ? "is-today" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => handleSelectDay(day)}
              >
                <span className="day-number">{day.date.getDate()}</span>
                {taskCount > 0 ? <span className="task-badge">{taskCount} tareas</span> : null}
              </button>
            );
          })}
        </div>
      </section>

      <aside className="agenda-card">
        <div className="agenda-header">
          <p className="eyebrow">Dia seleccionado</p>
          <h2>
            {selectedDate.toLocaleDateString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </h2>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <label htmlFor="new-task">Nueva tarea</label>
          <div className="task-form-row">
            <input
              id="new-task"
              type="text"
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="Escribe una tarea para este dia"
            />
            <button type="submit">Agregar</button>
          </div>
        </form>

        <div className="task-list">
          {selectedTasks.length === 0 ? (
            <p className="empty-state">No hay tareas para este dia. Agrega la primera.</p>
          ) : (
            selectedTasks.map((task) => (
              <article key={task.id} className="task-item">
                <label className="task-content">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className={task.completed ? "task-done" : ""}>{task.text}</span>
                </label>
                <button
                  type="button"
                  className="delete-btn"
                  aria-label="Eliminar tarea"
                  title="Eliminar tarea"
                  onClick={() => removeTask(task.id)}
                >
                  Eliminar
                </button>
              </article>
            ))
          )}
        </div>
      </aside>
    </main>
  );
}
