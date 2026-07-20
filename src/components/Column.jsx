import { MoreVertical, Plus, Flower2 } from "lucide-react";
import "./Column.css";

export default function Column({ title, tasks }) {
  return (
    <div className="column">
      <div className="column-header">
        <h3 className="column-title">{title}</h3>
        <MoreVertical size={18} className="column-options" />
      </div>

      <button className="add-task-btn">
        <Plus size={16} />
        Add a task
      </button>

      <div className="column-content">
        {tasks.length > 0 ? (
          <div className="tasks-list">
            {/* Sẽ render TaskCard ở Phase sau */}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Flower2 size={48} className="empty-icon" />
            </div>
            <h4>No tasks yet</h4>
            <p>Click "+" above to add a new task</p>
          </div>
        )}
      </div>
    </div>
  );
}
