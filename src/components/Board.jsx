import { useState, useEffect } from "react";
import storage from "../utils/StorageManager";
import Column from "./Column";
import "./Board.css";

export default function Board() {
  const [columns, setColumns] = useState({ todo: [], doing: [], done: [] });

  useEffect(() => {
    // Gọi OOP StorageManager, vì chưa có gì nên nó sẽ trả về 3 mảng rỗng
    const data = storage.getBoardData();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColumns(data);
  }, []);

  return (
    <div className="board-wrapper">
      <div className="board-canvas">
        <Column title="Việc cần làm của tôi" id="todo" tasks={columns.todo} />
        <Column title="Đang thực hiện" id="doing" tasks={columns.doing} />
        <Column title="Đã hoàn thành" id="done" tasks={columns.done} />

        {/* Nút Add new list mô phỏng theo ảnh */}
        <button className="add-list-btn">+ Add new list</button>
      </div>
    </div>
  );
}
