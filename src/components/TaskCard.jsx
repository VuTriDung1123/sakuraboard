import {
  Circle,
  CheckCircle2,
  Calendar as CalendarIcon,
  Paperclip,
  Trash2,
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { parse, isBefore, startOfDay } from "date-fns";
import "./TaskCard.css";

export default function TaskCard({ task, onToggle, onDelete }) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "Task", task },
    disabled: task.completed,
  });

  let isOverdue = false;

  if (task.dueDate && !task.completed) {
    try {
      const parsedDueDate = parse(task.dueDate, "d/M/yyyy", new Date());
      const today = startOfDay(new Date());
      isOverdue = isBefore(parsedDueDate, today);
    } catch (error) {
      isOverdue = false;
    }
  }

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    border: isDragging
      ? "1px solid var(--sakura-primary)"
      : "1px solid transparent",
  };

  return (
    <div
      className={`task-card ${task.completed ? "completed" : ""} ${isOverdue ? "overdue" : ""}`}
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <div
        className="task-icon-wrapper"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onToggle}
      >
        {task.completed ? (
          <CheckCircle2 size={18} className="task-check-icon checked" />
        ) : (
          <Circle size={18} className="task-check-icon" />
        )}
      </div>
      <div className="task-info">
        <span className="task-title">{task.title}</span>
        {task.details && <span className="task-details">{task.details}</span>}

        <div className="task-badges-container">
          {task.label && (
            <span
              className="task-badge label"
              style={{
                color: task.label.color,
                backgroundColor: `${task.label.color}20`,
              }}
            >
              {task.label.icon} {task.label.text}
            </span>
          )}
          {task.dueDate && (
            <span
              className={`task-badge date ${isOverdue ? "date-overdue" : ""}`}
            >
              <CalendarIcon size={12} /> {task.dueDate}
            </span>
          )}
          {task.attachment && (
            <span className="task-badge file">
              <Paperclip size={12} /> File
            </span>
          )}
        </div>
      </div>
      <div
        className="task-delete-btn"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onDelete?.();
        }}
      >
        <Trash2 size={16} />
      </div>
    </div>
  );
}
