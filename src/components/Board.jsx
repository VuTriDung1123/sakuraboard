// src/components/Board.jsx
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Calendar, User, Plus } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
  SortableContext,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import storage from "../utils/StorageManager";
import Column from "./Column";
import TaskCard from "./TaskCard";
import "./Board.css";

export default function Board({ activeTab, layout, searchQuery }) {
  const [lists, setLists] = useState([]);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const inputRef = useRef(null);

  const [activeTask, setActiveTask] = useState(null);
  const [activeColumn, setActiveColumn] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    setLists(storage.getBoardData());
  }, []);
  useEffect(() => {
    if (isAddingList && inputRef.current) inputRef.current.focus();
  }, [isAddingList]);

  const saveState = (newLists) => {
    setLists(newLists);
    storage.saveBoardData(newLists);
  };

  const handleAddList = () => {
    if (newListTitle.trim() === "") {
      setIsAddingList(false);
      return;
    }
    const newList = {
      id: `list-${Date.now()}`,
      title: newListTitle,
      tasks: [],
    };
    saveState([...lists, newList]);
    setNewListTitle("");
    setIsAddingList(false);
  };

  const updateList = (listId, updatedTasks) => {
    saveState(
      lists.map((l) => (l.id === listId ? { ...l, tasks: updatedTasks } : l)),
    );
  };

  // --- CÁC HÀM XỬ LÝ MỚI CHO CỘT ---
  const handleDeleteList = (listId) =>
    saveState(lists.filter((l) => l.id !== listId));

  const handleRenameList = (listId, newTitle) => {
    saveState(
      lists.map((l) => (l.id === listId ? { ...l, title: newTitle } : l)),
    );
  };

  const handleDeleteCompleted = (listId) => {
    saveState(
      lists.map((l) =>
        l.id === listId
          ? { ...l, tasks: l.tasks.filter((t) => !t.completed) }
          : l,
      ),
    );
  };

  // --- GIỮ NGUYÊN CÁC HÀM DnD CŨ ---
  const findListIdByTaskId = (taskId) =>
    lists.find((list) => list.tasks.some((task) => task.id === taskId))?.id;

  const handleDragStart = (event) => {
    const { active } = event;
    if (active.data.current?.type === "Column") {
      setActiveColumn(active.data.current.list);
      return;
    }
    if (active.data.current?.type === "Task") {
      const listId = findListIdByTaskId(active.id);
      if (listId)
        setActiveTask(
          lists
            .find((l) => l.id === listId)
            .tasks.find((t) => t.id === active.id),
        );
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over || active.data.current?.type === "Column") return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const activeListId = findListIdByTaskId(activeId);
    const overListId =
      findListIdByTaskId(overId) ||
      (lists.some((l) => l.id === overId) ? overId : null);

    if (!activeListId || !overListId || activeListId === overListId) return;

    setLists((prev) => {
      const activeListIndex = prev.findIndex((l) => l.id === activeListId);
      const overListIndex = prev.findIndex((l) => l.id === overListId);
      const newLists = JSON.parse(JSON.stringify(prev));
      const activeTaskIndex = newLists[activeListIndex].tasks.findIndex(
        (t) => t.id === activeId,
      );

      const [movedTask] = newLists[activeListIndex].tasks.splice(
        activeTaskIndex,
        1,
      );
      const overTaskIndex = newLists[overListIndex].tasks.findIndex(
        (t) => t.id === overId,
      );
      const insertIndex =
        overTaskIndex >= 0
          ? overTaskIndex
          : newLists[overListIndex].tasks.length;

      newLists[overListIndex].tasks.splice(insertIndex, 0, movedTask);
      return newLists;
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    setActiveColumn(null);
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (active.data.current?.type === "Column") {
      if (activeId !== overId) {
        setLists((prev) => {
          const oldIndex = prev.findIndex((l) => l.id === activeId);
          const newIndex = prev.findIndex((l) => l.id === overId);
          const newLists = arrayMove(prev, oldIndex, newIndex);
          storage.saveBoardData(newLists);
          return newLists;
        });
      }
      return;
    }

    const activeListId = findListIdByTaskId(activeId);
    const overListId =
      findListIdByTaskId(overId) ||
      (lists.some((l) => l.id === overId) ? overId : null);

    if (activeListId && overListId && activeListId === overListId) {
      setLists((prev) => {
        const listIndex = prev.findIndex((l) => l.id === activeListId);
        const currentTasks = [...prev[listIndex].tasks];
        const oldIndex = currentTasks.findIndex((t) => t.id === activeId);
        const newIndex = currentTasks.findIndex((t) => t.id === overId);
        if (oldIndex !== newIndex) {
          const newTasks = arrayMove(currentTasks, oldIndex, newIndex);
          const newLists = [...prev];
          newLists[listIndex] = { ...newLists[listIndex], tasks: newTasks };
          storage.saveBoardData(newLists);
          return newLists;
        }
        storage.saveBoardData(prev);
        return prev;
      });
    } else {
      storage.saveBoardData(lists);
    }
  };

  const dropAnimationConfig = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: { active: { opacity: "0.5" } },
    }),
  };

  if (activeTab !== "main_board") {
    return (
      <div className="empty-page">
        <div className="empty-header">
          {activeTab === "due_today" ? (
            <Calendar size={24} />
          ) : (
            <User size={24} />
          )}
          <h2>{activeTab === "due_today" ? "Due today" : "Assigned to me"}</h2>
        </div>
        <div className="empty-box">No matching results</div>
      </div>
    );
  }

  const listIds = lists.map((l) => l.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        className={`board-wrapper ${layout === "list" ? "layout-list" : ""}`}
      >
        <div className="board-canvas">
          <SortableContext items={listIds} strategy={rectSortingStrategy}>
            {lists.map((list) => (
              <Column
                key={list.id}
                list={list}
                layout={layout}
                searchQuery={searchQuery}
                updateList={updateList}
                onDeleteList={handleDeleteList}
                onRenameList={handleRenameList}
                onDeleteCompleted={handleDeleteCompleted}
              />
            ))}
          </SortableContext>

          {isAddingList ? (
            <div className="add-list-input-container">
              <input
                ref={inputRef}
                type="text"
                placeholder="New list"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddList()}
                onBlur={handleAddList}
              />
              <Plus
                size={20}
                className="add-list-icon"
                onClick={handleAddList}
              />
            </div>
          ) : (
            <button
              className="add-list-btn"
              onClick={() => setIsAddingList(true)}
            >
              + Add new list
            </button>
          )}
        </div>
      </div>

      {createPortal(
        <DragOverlay dropAnimation={dropAnimationConfig}>
          {activeColumn ? (
            <div style={{ width: "320px", opacity: 0.8 }}>
              <Column
                list={activeColumn}
                layout={layout}
                updateList={() => {}}
              />
            </div>
          ) : null}
          {activeTask ? (
            <div style={{ width: "320px" }}>
              <TaskCard task={activeTask} onToggle={() => {}} />
            </div>
          ) : null}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  );
}
