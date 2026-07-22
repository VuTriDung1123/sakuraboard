// src/components/Column.jsx
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  MoreVertical,
  Plus,
  ChevronUp,
  ChevronDown,
  Calendar as CalendarIcon,
  Tag,
  Paperclip,
  Circle,
  X,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sun,
} from "lucide-react";
import { Task } from "../utils/StorageManager";
import TaskCard from "./TaskCard";
import "./Column.css";

const DEFAULT_LABELS = [
  { id: "important", text: "Important", color: "#ff4d4f", icon: "❗" },
  { id: "urgent", text: "Urgent", color: "#cf1322", icon: "🚨" },
  { id: "hot", text: "Hot", color: "#d4380d", icon: "🔥" },
  { id: "idea", text: "Idea", color: "#d4b106", icon: "💡" },
  { id: "favorite", text: "Favorite", color: "#d4b106", icon: "⭐" },
  { id: "watching", text: "Watching", color: "#595959", icon: "👀" },
];

export default function Column({
  list,
  layout,
  updateList,
  searchQuery,
  onDeleteList,
  onRenameList,
  onDeleteCompleted,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDetails, setNewTaskDetails] = useState("");
  const [dueDate, setDueDate] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });
  const [isManagingLabels, setIsManagingLabels] = useState(false);
  const [labels, setLabels] = useState(() => {
    const saved = localStorage.getItem("sakura_labels");
    return saved ? JSON.parse(saved) : DEFAULT_LABELS;
  });
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [showCompleted, setShowCompleted] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const actionMenuRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameTitle, setRenameTitle] = useState(list.title);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: { type: "Column", list },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target))
        setShowMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenActionMenu = (menuType, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPopoverPos({ top: rect.bottom + 8, left: rect.left - 10 });
    setActiveMenu(menuType);
    setIsManagingLabels(false);
  };

  const getDaysInMonth = (year, month) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleSelectDate = (day) => {
    const dateStr = `${day}/${currentMonth + 1}/${currentYear}`;
    setDueDate(dateStr);
    setActiveMenu(null);
  };

  const saveLabels = (newLabels) => {
    setLabels(newLabels);
    localStorage.setItem("sakura_labels", JSON.stringify(newLabels));
  };

  const handleDeleteLabel = (id) =>
    saveLabels(labels.filter((l) => l.id !== id));

  const handleAddLabel = () => {
    const newLabel = {
      id: `lbl_${Date.now()}`,
      text: "New Label",
      color: "#ffb7c5",
      icon: "🌸",
    };
    saveLabels([...labels, newLabel]);
  };

  const handleSaveTask = () => {
    if (newTaskTitle.trim() === "") {
      setIsAdding(false);
      return;
    }
    const newTask = new Task(
      newTaskTitle,
      newTaskDetails,
      dueDate,
      selectedLabel,
      attachment,
    );
    updateList(list.id, [newTask, ...list.tasks]);
    setNewTaskTitle("");
    setNewTaskDetails("");
    setDueDate(null);
    setSelectedLabel(null);
    setAttachment(null);
    setActiveMenu(null);
    setIsAdding(false);
  };

  const handleOpenLocalFile = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file)
      setAttachment({ name: file.name, url: URL.createObjectURL(file) });
  };

  const toggleTaskCompletion = (taskId) => {
    const updatedTasks = list.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t,
    );
    updateList(list.id, updatedTasks);
  };

  const handleDeleteTask = (taskId) => {
    updateList(
      list.id,
      list.tasks.filter((t) => t.id !== taskId),
    );
  };

  const filteredTasks = list.tasks.filter((t) => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(lowerQuery) ||
      (t.details && t.details.toLowerCase().includes(lowerQuery))
    );
  });

  const activeTasks = filteredTasks.filter((t) => !t.completed);
  const completedTasks = filteredTasks.filter((t) => t.completed);
  const activeTaskIds = activeTasks.map((t) => t.id);

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days = [];
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday =
        d === today.getDate() &&
        currentMonth === today.getMonth() &&
        currentYear === today.getFullYear();
      days.push(
        <div
          key={d}
          className={`calendar-day ${isToday ? "today" : ""}`}
          onClick={() => handleSelectDate(d)}
        >
          {d}
        </div>,
      );
    }
    return (
      <div className="mini-calendar">
        <div className="calendar-header">
          <span>
            {monthNames[currentMonth]} {currentYear}
          </span>
          <div className="calendar-nav">
            <ChevronLeft size={16} onClick={handlePrevMonth} />
            <ChevronRight size={16} onClick={handleNextMonth} />
          </div>
        </div>
        <div className="calendar-weekdays">
          <span>S</span>
          <span>M</span>
          <span>T</span>
          <span>W</span>
          <span>T</span>
          <span>F</span>
          <span>S</span>
        </div>
        <div className="calendar-grid">{days}</div>
      </div>
    );
  };

  return (
    <div
      className={`column ${layout === "list" ? "column-list-mode" : ""}`}
      ref={setNodeRef}
      style={style}
    >
      <div
        className="column-header"
        {...attributes}
        {...listeners}
        style={{ cursor: "grab" }}
      >
        {isRenaming ? (
          <input
            type="text"
            autoFocus
            value={renameTitle}
            onChange={(e) => setRenameTitle(e.target.value)}
            onBlur={() => {
              onRenameList?.(list.id, renameTitle);
              setIsRenaming(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onRenameList?.(list.id, renameTitle);
                setIsRenaming(false);
              }
            }}
            className="rename-input"
            onPointerDown={(e) => e.stopPropagation()}
          />
        ) : (
          <h3 className="column-title">{list.title}</h3>
        )}

        <div
          className="menu-container"
          ref={menuRef}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="menu-trigger" onClick={() => setShowMenu(!showMenu)}>
            <MoreVertical size={18} className="column-options" />
          </div>
          {showMenu && (
            <div className="dropdown-menu">
              <div
                className="dropdown-item"
                onClick={() => {
                  setIsRenaming(true);
                  setShowMenu(false);
                }}
              >
                Rename list
              </div>
              <div className="dropdown-divider"></div>
              <div
                className="dropdown-item"
                onClick={() => {
                  onDeleteList?.(list.id);
                  setShowMenu(false);
                }}
              >
                Delete list
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  onDeleteCompleted?.(list.id);
                  setShowMenu(false);
                }}
              >
                Delete all completed
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="column-content">
        {!isAdding && (
          <button className="add-task-btn" onClick={() => setIsAdding(true)}>
            <Plus size={18} className="add-icon" /> Add a task
          </button>
        )}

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
            </div>

            <div className="selected-badges">
              {selectedLabel && (
                <div
                  className="badge label-badge"
                  style={{
                    color: selectedLabel.color,
                    backgroundColor: `${selectedLabel.color}20`,
                  }}
                >
                  <span>
                    {selectedLabel.icon} {selectedLabel.text}
                  </span>
                  <X size={14} onClick={() => setSelectedLabel(null)} />
                </div>
              )}
              {dueDate && (
                <div className="badge date-badge">
                  <CalendarIcon size={14} /> <span>{dueDate}</span>
                  <X size={14} onClick={() => setDueDate(null)} />
                </div>
              )}
              {attachment && (
                <div
                  className="badge attachment-badge"
                  onClick={() => window.open(attachment.url, "_blank")}
                >
                  <Paperclip size={14} />{" "}
                  <span className="truncate">{attachment.name}</span>
                  <X
                    size={14}
                    onClick={(e) => {
                      e.stopPropagation();
                      setAttachment(null);
                    }}
                  />
                </div>
              )}
            </div>

            <div className="input-actions" ref={actionMenuRef}>
              <CalendarIcon
                size={18}
                className="action-trigger-btn"
                onClick={(e) => handleOpenActionMenu("date", e)}
              />
              <Tag
                size={18}
                className="action-trigger-btn"
                onClick={(e) => handleOpenActionMenu("label", e)}
              />
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <Paperclip
                size={18}
                className="action-trigger-btn"
                onClick={handleOpenLocalFile}
              />
              <button className="save-btn" onClick={handleSaveTask}>
                Save
              </button>
            </div>
          </div>
        )}

        <div className="tasks-list">
          <SortableContext
            items={activeTaskIds}
            strategy={verticalListSortingStrategy}
          >
            {activeTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={() => toggleTaskCompletion(task.id)}
                onDelete={() => handleDeleteTask(task.id)}
              />
            ))}
          </SortableContext>
        </div>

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
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {activeMenu &&
        createPortal(
          <div
            className="popover-overlay"
            onClick={() => {
              setActiveMenu(null);
              setIsManagingLabels(false);
            }}
          >
            <div
              className={`popover-menu ${activeMenu === "date" ? "date-popover" : "label-popover"}`}
              style={{ top: popoverPos.top, left: popoverPos.left }}
              onClick={(e) => e.stopPropagation()}
            >
              {activeMenu === "date" && (
                <>
                  <div
                    className="popover-item"
                    onClick={() => handleSelectDate(today.getDate())}
                  >
                    <CalendarIcon size={16} /> Today
                  </div>
                  <div
                    className="popover-item"
                    onClick={() => handleSelectDate(today.getDate() + 1)}
                  >
                    <Sun size={16} /> Tomorrow
                  </div>
                  <div
                    className="popover-item"
                    onClick={() => handleSelectDate(today.getDate() + 7)}
                  >
                    <CalendarIcon size={16} color="#52c41a" /> Next week
                  </div>
                  <div className="popover-divider"></div>
                  {renderCalendar()}
                </>
              )}

              {activeMenu === "label" && (
                <>
                  {!isManagingLabels ? (
                    <>
                      <input
                        type="text"
                        placeholder="Search"
                        className="popover-search"
                      />
                      <div className="label-list-scroll">
                        {labels.map((lbl) => (
                          <div
                            key={lbl.id}
                            className="popover-label-item"
                            onClick={() => {
                              setSelectedLabel(lbl);
                              setActiveMenu(null);
                            }}
                          >
                            <span
                              style={{
                                color: lbl.color,
                                backgroundColor: `${lbl.color}20`,
                              }}
                              className="label-preview"
                            >
                              {lbl.icon} {lbl.text}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="popover-divider"></div>
                      <div
                        className="popover-action-text"
                        onClick={() => setIsManagingLabels(true)}
                      >
                        <Edit2 size={14} /> Manage labels
                      </div>
                    </>
                  ) : (
                    <div className="label-manager-view">
                      <div className="manager-header">Label Manager</div>
                      <div className="label-list-scroll manager-scroll">
                        {labels.map((lbl) => (
                          <div key={lbl.id} className="manager-label-item">
                            <span
                              style={{
                                color: lbl.color,
                                backgroundColor: `${lbl.color}20`,
                              }}
                              className="label-preview"
                            >
                              {lbl.icon} {lbl.text}
                            </span>
                            <div className="manager-actions">
                              <Trash2
                                size={14}
                                className="trash-icon"
                                onClick={() => handleDeleteLabel(lbl.id)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="add-label-btn" onClick={handleAddLabel}>
                        <Plus size={16} /> Add label
                      </div>
                      <div className="manager-footer">
                        <span onClick={() => setIsManagingLabels(false)}>
                          Cancel
                        </span>
                        <span
                          className="save-text"
                          onClick={() => setIsManagingLabels(false)}
                        >
                          Save
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
