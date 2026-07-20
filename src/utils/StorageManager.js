// File: src/utils/StorageManager.js
import { v4 as uuidv4 } from "uuid";

// Class định nghĩa cấu trúc chuẩn của một Task
export class Task {
  constructor(title, deadline, priority) {
    this.id = uuidv4(); // Sinh ID ngẫu nhiên, bắt buộc cho DnD Kit
    this.title = title;
    this.deadline = deadline;
    this.priority = priority; // 'low', 'medium', 'high'
    this.createdAt = new Date().toISOString();
  }
}

// State mặc định ban đầu nếu LocalStorage trống
const defaultBoardState = {
  todo: [],
  doing: [],
  done: [],
};

// Class quản lý LocalStorage
class StorageManager {
  constructor(storageKey = "sakuraboard_tasks") {
    this.storageKey = storageKey;
  }

  // Lấy dữ liệu từ trình duyệt
  getBoardData() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        return JSON.parse(data);
      }
      // Nếu chưa có, tự động tạo state mặc định và lưu lại
      this.saveBoardData(defaultBoardState);
      return defaultBoardState;
    } catch (error) {
      console.error("Lỗi khi đọc LocalStorage:", error);
      return defaultBoardState; // Fallback an toàn nếu có lỗi parse JSON
    }
  }

  // Ghi đè dữ liệu mới xuống trình duyệt
  saveBoardData(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error("Lỗi khi lưu LocalStorage:", error);
    }
  }
}

// Export một instance duy nhất (Singleton Pattern) để dùng chung toàn app
const storage = new StorageManager();
export default storage;
