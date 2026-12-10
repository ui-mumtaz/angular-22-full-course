export interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: number; // a timestamp: survives JSON.stringify / JSON.parse unchanged
}
