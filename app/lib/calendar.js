export const STORAGE_KEY = "calendar-agenda-tasks";

export const DAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const MONTH_NAMES = [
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

export const CATEGORIES = [
  { id: "personal", label: "Personal" },
  { id: "trabajo", label: "Trabajo" },
  { id: "estudios", label: "Estudios" },
  { id: "ocio", label: "Ocio" }
];

export function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return formatDateKey(date);
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

// Semanas completas (de lunes a domingo) que cubren el mes.
export function getCalendarDays(currentMonth) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  return Array.from({ length: total }, (_, index) => {
    const date = new Date(year, month, index - startOffset + 1);
    return {
      date,
      key: formatDateKey(date),
      isCurrentMonth: date.getMonth() === month
    };
  });
}

// Las tareas guardadas con la primera versión no tienen hora ni categoría.
export function getCategory(task) {
  return CATEGORIES.some((item) => item.id === task.category) ? task.category : "personal";
}

// Primero las que tienen hora, en orden; después el resto, según se añadieron.
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
}

export function loadTasks() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  } catch (error) {
    console.error("No se pudieron cargar las tareas guardadas", error);
    return {};
  }
}

export function saveTasks(tasksByDate) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksByDate));
  } catch (error) {
    console.error("No se pudieron guardar las tareas", error);
  }
}

export function withTask(tasksByDate, dateKey, task) {
  return { ...tasksByDate, [dateKey]: [...(tasksByDate[dateKey] ?? []), task] };
}

export function withoutTask(tasksByDate, dateKey, taskId) {
  const next = { ...tasksByDate };
  const remaining = (next[dateKey] ?? []).filter((task) => task.id !== taskId);

  if (remaining.length > 0) {
    next[dateKey] = remaining;
  } else {
    delete next[dateKey];
  }

  return next;
}
