// src/components/Board.jsx
import { useState, useEffect, useRef } from "react";
import { Calendar, User, Plus } from "lucide-react";
import storage from "../utils/StorageManager";
import Column from "./Column";
import "./Board.css";

export default function Board({ activeTab, layout }) {
  const [lists, setLists] = useState([]);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    setLists(storage.getBoardData());
  }, []);

  useEffect(() => {
    if (isAddingList && inputRef.current) {
      inputRef.current.focus();
    }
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
    const newLists = lists.map((list) =>
      list.id === listId ? { ...list, tasks: updatedTasks } : list,
    );
    saveState(newLists);
  };

  if (activeTab !== "main_board") {
    // ... (Giữ nguyên code trang rỗng từ phase trước)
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

  return (
    <div className={`board-wrapper ${layout === "list" ? "layout-list" : ""}`}>
      <div className="board-canvas">
        {lists.map((list) => (
          <Column
            key={list.id}
            list={list}
            layout={layout}
            updateList={updateList}
          />
        ))}

        {/* UI Tạo list mới */}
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
            <Plus size={20} className="add-list-icon" onClick={handleAddList} />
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
  );
}
