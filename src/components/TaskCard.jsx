// src/components/TaskCard.jsx
import { Circle, CheckCircle2 } from "lucide-react";
import "./TaskCard.css";

export default function TaskCard({ task, onToggle }) {
  return (
    <div className={`task-card ${task.completed ? "completed" : ""}`}>
      <div className="task-icon-wrapper" onClick={onToggle}>
        {task.completed ? (
          <CheckCircle2 size={18} className="task-check-icon checked" />
        ) : (
          <Circle size={18} className="task-check-icon" />
        )}
      </div>
      <div className="task-info">
        <span className="task-title">{task.title}</span>
        {task.details && <span className="task-details">{task.details}</span>}
      </div>
    </div>
  );
}
