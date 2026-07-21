// src/components/Column.jsx
import { useState, useRef, useEffect } from "react";
import {
  MoreVertical,
  Plus,
  ChevronUp,
  ChevronDown,
  Calendar,
  Tag,
  Paperclip,
  Circle,
} from "lucide-react";
import { Task } from "../utils/StorageManager";
import TaskCard from "./TaskCard";
import "./Column.css";

export default function Column({ list, layout, updateList }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDetails, setNewTaskDetails] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target))
        setShowMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeTasks = list.tasks.filter((t) => !t.completed);
  const completedTasks = list.tasks.filter((t) => t.completed);

  const handleSaveTask = () => {
    if (newTaskTitle.trim() === "") {
      setIsAdding(false);
      return;
    }
    const newTask = new Task(newTaskTitle, newTaskDetails);
    updateList(list.id, [newTask, ...list.tasks]); // Add lên đầu
    setNewTaskTitle("");
    setNewTaskDetails("");
    setIsAdding(false);
  };

  const toggleTaskCompletion = (taskId) => {
    const updatedTasks = list.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t,
    );
    updateList(list.id, updatedTasks);
  };

  return (
    <div className={`column ${layout === "list" ? "column-list-mode" : ""}`}>
      <div className="column-header">
        <h3 className="column-title">{list.title}</h3>

        {/* Dropdown Menu */}
        <div className="menu-container" ref={menuRef}>
          <div className="menu-trigger" onClick={() => setShowMenu(!showMenu)}>
            <MoreVertical size={18} className="column-options" />
          </div>
          {showMenu && (
            <div className="dropdown-menu">
              <div className="dropdown-item">Sort By</div>
              <div className="dropdown-item">Rename list</div>
              <div className="dropdown-item">Share list</div>
              <div className="dropdown-item">Set color</div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item">Delete list</div>
              <div className="dropdown-item">Delete all completed tasks</div>
            </div>
          )}
        </div>
      </div>

      <div className="column-content">
        {!isAdding && (
          <button className="add-task-btn" onClick={() => setIsAdding(true)}>
            <Plus size={18} className="add-icon" />
            Add a task
          </button>
        )}

        {/* Form nhập chi tiết Task */}
        {isAdding && (
          <div className="task-input-card">
            <div className="input-row">
              <Circle size={18} className="task-check-icon" />
              <div className="input-fields">
                <input
                  type="text"
                  autoFocus
                  placeholder="Title"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="title-input"
                />
                <input
                  type="text"
                  placeholder="Details"
                  value={newTaskDetails}
                  onChange={(e) => setNewTaskDetails(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveTask()}
                  className="details-input"
                />
              </div>
              <MoreVertical size={18} className="more-options-icon" />
            </div>
            <div className="input-actions">
              <Calendar size={16} />
              <Tag size={16} />
              <Paperclip size={16} />
              <button className="save-btn" onClick={handleSaveTask}>
                Save
              </button>
            </div>
          </div>
        )}

        {/* Danh sách Active Tasks */}
        <div className="tasks-list">
          {activeTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={() => toggleTaskCompletion(task.id)}
            />
          ))}
        </div>

        {/* Danh sách Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="completed-section">
            <div
              className="completed-header"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <span>Completed ({completedTasks.length})</span>
              {showCompleted ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
            </div>
            {showCompleted && (
              <div className="completed-list">
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={() => toggleTaskCompletion(task.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
