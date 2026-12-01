import { Injectable, computed, signal } from '@angular/core';
import { Task, TaskPriority, TaskStatus } from './task';

export interface TaskComment {
  id: number;
  message: string;
  postedAt: Date;
  author?: string;
}

@Injectable({ providedIn: 'root' })
export class TaskStore {
  readonly tasks = signal<Task[]>([
    {
      id: 1,
      title: 'Write the release notes',
      status: 'doing',
      priority: 'high',
      dueDate: new Date(2026, 11, 5, 18, 0),
      assignee: { name: 'Alice' },
      tags: ['docs', 'release'],
      estimateHours: 3,
      steps: [
        {
          title: 'Collect merged changes',
          children: [{ title: 'Flag breaking changes' }],
        },
        { title: 'Send the draft for review' },
      ],
    },
    {
      id: 2,
      title: 'Review the pull request for the settings page',
      status: 'todo',
      priority: 'normal',
      dueDate: null,
      assignee: null,
      tags: ['review'],
      estimateHours: 1.5,
    },
    {
      id: 3,
      title: 'Upgrade dependencies',
      status: 'done',
      priority: 'low',
      dueDate: new Date(2026, 10, 28, 12, 0),
      assignee: { name: 'Bob' },
      tags: [],
      estimateHours: 2,
    },
  ]);

  readonly doneCount = computed(
    () => this.tasks().filter((t) => t.status === 'done').length,
  );
  readonly comments = signal<Record<number, readonly TaskComment[]>>({});

  addComment(taskId: number, message: string, author = '') {
    this.comments.update((threads) => {
      const thread = threads[taskId] ?? [];
      const comment = {
        id: thread.length + 1,
        postedAt: new Date(),
        message,
        author,
      };
      return { ...threads, [taskId]: [comment, ...thread] };
    });
  }

  add(title: string, priority: TaskPriority): Task {
    const id = Math.max(0, ...this.tasks().map((task) => task.id)) + 1;
    const task: Task = {
      id,
      title,
      priority,
      status: 'todo',
      dueDate: null,
      assignee: null,
      tags: [],
      estimateHours: 0,
    };
    this.tasks.update((tasks) => [...tasks, task]);
    return task;
  }

  updatePlan(id: number, plan: Pick<Task, 'estimateHours' | 'tags'>) {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === id ? { ...task, ...plan } : task)),
    );
  }

  setStatus(id: number, status: TaskStatus) {
    this.tasks.update((tasks) =>
      tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    );
  }
}
