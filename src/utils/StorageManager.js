// src/utils/StorageManager.js
import { v4 as uuidv4 } from "uuid";

export class Task {
  constructor(title, details = "") {
    this.id = uuidv4();
    this.title = title;
    this.details = details;
    this.completed = false; // Trạng thái hoàn thành nằm ngay trong Task
    this.createdAt = new Date().toISOString();
  }
}

// Khởi tạo 1 list mặc định
const defaultBoardState = [
  {
    id: "list-1",
    title: "Việc cần làm của tôi",
    tasks: [],
  },
];

class StorageManager {
  constructor(storageKey = "sakuraboard_v2_tasks") {
    this.storageKey = storageKey;
  }

  getBoardData() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) return JSON.parse(data);
      this.saveBoardData(defaultBoardState);
      return defaultBoardState;
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      return defaultBoardState;
    }
  }

  saveBoardData(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      /* empty */
    }
  }
}

const storage = new StorageManager();
export default storage;
