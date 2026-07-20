import { Search, Settings, Bell, Grid, RefreshCw } from "lucide-react";
import "./TopBar.css";

export default function TopBar() {
  return (
    <header className="topbar">
      <div className="board-title">Main Board</div>

      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input type="text" placeholder="Search tasks..." />
      </div>

      <div className="topbar-actions">
        <RefreshCw size={20} className="icon-btn" />
        <Grid size={20} className="icon-btn" />
        <Bell size={20} className="icon-btn" />
        <Settings size={20} className="icon-btn" />
        <div className="avatar">VD</div>
      </div>
    </header>
  );
}
