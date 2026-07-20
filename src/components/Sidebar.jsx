import { Calendar, User, LayoutDashboard, Plus, Star } from "lucide-react";
import "./Sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="logo-container">
        <div className="logo-icon">🌸</div>
        <h1 className="logo-text">SakuraBoard</h1>
      </div>

      <nav className="menu-nav">
        <div className="menu-item">
          <Calendar size={18} />
          <span>Due today</span>
        </div>
        <div className="menu-item">
          <User size={18} />
          <span>Assigned to me</span>
        </div>

        <div className="divider"></div>

        <div className="menu-item active">
          <LayoutDashboard size={18} />
          <span>Main Board</span>
        </div>
        <div className="menu-item">
          <Plus size={18} />
          <span>Add Board</span>
        </div>
      </nav>

      <div className="premium-ad">
        <Star size={18} color="gold" />
        <span>Try Premium for free</span>
      </div>
    </aside>
  );
}
