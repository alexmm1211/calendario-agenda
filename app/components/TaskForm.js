import { useEffect, useRef, useState } from "react";
import { CATEGORIES, getCategory } from "../lib/calendar";

// Sirve para crear y, si recibe `task`, para editar una tarea existente.
export default function TaskForm({ dateKey, task, onSubmit, onCancel }) {
  const [text, setText] = useState(task?.text ?? "");
  const [time, setTime] = useState(task?.time ?? "");
  const [category, setCategory] = useState(task ? getCategory(task) : "personal");
  const [date, setDate] = useState(dateKey);
  const textRef = useRef(null);
  const isEditing = Boolean(task);

  useEffect(() => {
    if (isEditing) {
      textRef.current?.focus();
    }
  }, [isEditing]);

  function handleSubmit(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      textRef.current?.focus();
      return;
    }
    onSubmit({ text: value, time, category }, isEditing ? date : dateKey);
    if (!isEditing) {
      setText("");
      setTime("");
    }
  }

  return (
    <form
      className="task-form"
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isEditing) {
          onCancel();
        }
      }}
    >
      <label className="field">
        <span>{isEditing ? "Editar tarea" : "Nueva tarea"}</span>
        <input
          ref={textRef}
          type="text"
          value={text}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => setText(event.target.value)}
          placeholder="Llamar al dentista"
        />
      </label>

      <fieldset className="categories">
        <legend className="sr-only">Categoría</legend>
        {CATEGORIES.map((item) => (
          <label key={item.id} className={`category cat-${item.id}`}>
            <input
              type="radio"
              name="category"
              value={item.id}
              checked={category === item.id}
              onChange={() => setCategory(item.id)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="form-row">
        {isEditing ? (
          <label className="field">
            <span>Día</span>
            <input
              type="date"
              value={date}
              required
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
        ) : null}
        <label className="field">
          <span>Hora (opcional)</span>
          <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </label>
        <div className="form-actions">
          {isEditing ? (
            <button type="button" className="ghost-btn" onClick={onCancel}>
              Cancelar
            </button>
          ) : null}
          <button type="submit" className="primary-btn">
            {isEditing ? "Guardar" : "Añadir"}
          </button>
        </div>
      </div>
    </form>
  );
}
