import { useEffect, useMemo, useRef } from "react";
import {
  DAY_NAMES,
  MONTH_NAMES,
  addDays,
  formatDateKey,
  getCalendarDays,
  getCategory,
  sortTasks
} from "../lib/calendar";
import Icon from "./Icon";

const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const VISIBLE_TASKS = 2;
const SWIPE_DISTANCE = 50;

export default function MonthCalendar({
  month,
  todayKey,
  selectedKey,
  tasksByDate,
  onSelect,
  onChangeMonth,
  onToday
}) {
  const days = useMemo(() => getCalendarDays(month), [month]);
  const gridRef = useRef(null);
  const moveFocus = useRef(false);
  const touchStart = useRef(null);

  const focusableKey = days.some((day) => day.key === selectedKey)
    ? selectedKey
    : formatDateKey(month);

  useEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      gridRef.current?.querySelector('[tabindex="0"]')?.focus();
    }
  }, [selectedKey]);

  function handleKeyDown(event) {
    const step = KEY_STEPS[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    moveFocus.current = true;
    onSelect(addDays(event.target.dataset.key, step));
  }

  function handleTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) {
      return;
    }
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
      onChangeMonth(dx < 0 ? 1 : -1);
    }
  }

  return (
    <section className="calendar" aria-label="Calendario mensual">
      <header className="calendar-header">
        <h1 aria-live="polite">
          {MONTH_NAMES[month.getMonth()]} <span>{month.getFullYear()}</span>
        </h1>
        <div className="month-controls">
          <button type="button" className="today-btn" onClick={onToday}>
            Hoy
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onChangeMonth(-1)}
            aria-label="Mes anterior"
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onChangeMonth(1)}
            aria-label="Mes siguiente"
          >
            <Icon name="right" />
          </button>
        </div>
      </header>

      <div className="weekdays" aria-hidden="true">
        {DAY_NAMES.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>

      <div
        className="calendar-grid"
        ref={gridRef}
        onKeyDown={handleKeyDown}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current =
            event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={handleTouchEnd}
      >
        {days.map((day) => {
          const tasks = sortTasks(tasksByDate[day.key] ?? []);
          const pending = tasks.filter((task) => !task.completed);
          const extra = tasks.length - VISIBLE_TASKS;
          const isToday = day.key === todayKey;
          const label = day.date.toLocaleDateString("es-ES", {
            weekday: "long",
            day: "numeric",
            month: "long"
          });
          const summary =
            tasks.length > 0
              ? `, ${tasks.length} ${tasks.length === 1 ? "tarea" : "tareas"}, ${pending.length} sin hacer`
              : "";

          return (
            <button
              key={day.key}
              type="button"
              data-key={day.key}
              tabIndex={day.key === focusableKey ? 0 : -1}
              aria-label={`${label}${isToday ? ", hoy" : ""}${summary}`}
              aria-pressed={day.key === selectedKey}
              className={[
                "day-cell",
                day.isCurrentMonth ? "" : "is-outside",
                day.date.getDay() === 0 ? "is-sunday" : "",
                isToday ? "is-today" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelect(day.key)}
            >
              <span className="day-number">{day.date.getDate()}</span>
              <span className="day-tasks">
                {tasks.slice(0, VISIBLE_TASKS).map((task) => (
                  <span
                    key={task.id}
                    className={`day-task cat-${getCategory(task)}${task.completed ? " is-done" : ""}`}
                  >
                    <span className="day-task-text">{task.text}</span>
                  </span>
                ))}
                {extra > 0 ? <span className="day-more">+{extra}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
