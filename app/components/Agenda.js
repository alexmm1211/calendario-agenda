"use client";

import { useEffect, useState } from "react";
import {
  STORAGE_KEY,
  formatDateKey,
  loadTasks,
  parseDateKey,
  saveTasks,
  startOfMonth,
  withTask,
  withoutTask
} from "../lib/calendar";
import DaySheet from "./DaySheet";
import MonthCalendar from "./MonthCalendar";

const UNDO_MS = 6000;

// Se monta solo en el navegador: lee la fecha y localStorage al iniciarse.
export default function Agenda() {
  const [todayKey, setTodayKey] = useState(() => formatDateKey(new Date()));
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [tasksByDate, setTasksByDate] = useState(loadTasks);
  const [removed, setRemoved] = useState(null);

  useEffect(() => {
    saveTasks(tasksByDate);
  }, [tasksByDate]);

  useEffect(() => {
    // Mantiene sincronizadas varias pestañas y el día actual pasada la medianoche.
    function handleStorage(event) {
      if (event.key === STORAGE_KEY) {
        setTasksByDate(loadTasks());
      }
    }
    function refreshToday() {
      setTodayKey(formatDateKey(new Date()));
    }
    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", refreshToday);
    return () => {
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", refreshToday);
    };
  }, []);

  useEffect(() => {
    if (!removed) {
      return undefined;
    }
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  function selectDay(key) {
    setSelectedKey(key);
    setMonth(startOfMonth(parseDateKey(key)));
  }

  function goToToday() {
    const key = formatDateKey(new Date());
    setTodayKey(key);
    selectDay(key);
  }

  function changeMonth(direction) {
    setMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  }

  function addTask(key, values) {
    const task = { id: crypto.randomUUID(), completed: false, ...values };
    setTasksByDate((prev) => withTask(prev, key, task));
  }

  function replaceTask(key, updated) {
    setTasksByDate((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).map((task) => (task.id === updated.id ? updated : task))
    }));
  }

  function updateTask(oldKey, newKey, task) {
    if (oldKey === newKey) {
      replaceTask(oldKey, task);
      return;
    }
    setTasksByDate((prev) => withTask(withoutTask(prev, oldKey, task.id), newKey, task));
    selectDay(newKey);
  }

  function toggleTask(key, taskId) {
    const task = tasksByDate[key].find((item) => item.id === taskId);
    replaceTask(key, { ...task, completed: !task.completed });
  }

  function removeTask(key, task) {
    setTasksByDate((prev) => withoutTask(prev, key, task.id));
    setRemoved({ key, task });
  }

  function undoRemove() {
    setTasksByDate((prev) => withTask(prev, removed.key, removed.task));
    selectDay(removed.key);
    setRemoved(null);
  }

  return (
    <main className="page-shell">
      <MonthCalendar
        month={month}
        todayKey={todayKey}
        selectedKey={selectedKey}
        tasksByDate={tasksByDate}
        onSelect={selectDay}
        onChangeMonth={changeMonth}
        onToday={goToToday}
      />
      <DaySheet
        dateKey={selectedKey}
        todayKey={todayKey}
        tasksByDate={tasksByDate}
        onSelect={selectDay}
        onAdd={addTask}
        onUpdate={updateTask}
        onToggle={toggleTask}
        onRemove={removeTask}
      />
      <div className="toast-region" role="status">
        {removed ? (
          <div className="toast">
            <span>Tarea borrada</span>
            <button type="button" onClick={undoRemove}>
              Deshacer
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
