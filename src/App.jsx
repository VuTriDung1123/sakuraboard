// src/App.jsx
import { useState } from "react";
import "./App.css";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Board from "./components/Board";

function App() {
  const [activeTab, setActiveTab] = useState("main_board");
  const [layout, setLayout] = useState("board");
  const [searchQuery, setSearchQuery] = useState(""); // State mới cho thanh tìm kiếm

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-content">
        <TopBar
          activeTab={activeTab}
          layout={layout}
          setLayout={setLayout}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        <Board
          activeTab={activeTab}
          layout={layout}
          searchQuery={searchQuery}
        />
      </div>
    </div>
  );
}

export default App;
