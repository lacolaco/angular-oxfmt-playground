export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';

export interface TaskStep {
  title: string;
  children?: readonly TaskStep[];
}

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  assignee: { name: string } | null;
  tags: string[];
  estimateHours: number;
  steps?: readonly TaskStep[];
}
