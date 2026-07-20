// src/App.jsx
import "./App.css";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Board from "./components/Board";

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <Board />
      </div>
    </div>
  );
}

export default App;
