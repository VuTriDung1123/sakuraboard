// src/components/TopBar.jsx
import { Search, Settings, Bell, Grid, List, CheckCircle2 } from "lucide-react";
import "./TopBar.css";

export default function TopBar({
  activeTab,
  layout,
  setLayout,
  searchQuery,
  setSearchQuery,
}) {
  const renderTitle = () => {
    if (activeTab === "due_today") return "Due today";
    if (activeTab === "assigned") return "Assigned to me";
    return "Main Board";
  };

  return (
    <header className="topbar">
      <div className="board-title">{renderTitle()}</div>

      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)} // Cập nhật chữ nhập vào
        />
      </div>

      <div className="topbar-actions">
        <CheckCircle2 size={20} className="icon-btn" />
        <div
          className="layout-toggle"
          onClick={() => setLayout(layout === "board" ? "list" : "board")}
          title="Toggle Layout"
        >
          {layout === "board" ? (
            <Grid size={20} className="icon-btn" />
          ) : (
            <List size={20} className="icon-btn" />
          )}
        </div>
        <Bell size={20} className="icon-btn" />
        <Settings size={20} className="icon-btn" />
        <div className="avatar">VD</div>
      </div>
    </header>
  );
}
