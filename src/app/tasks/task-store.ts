import { Injectable, computed, signal } from '@angular/core';
import { Task, TaskStatus } from './task';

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

  readonly doneCount = computed(() => this.tasks().filter((t) => t.status === 'done').length);

  setStatus(id: number, status: TaskStatus) {
    this.tasks.update((tasks) => tasks.map((t) => (t.id === id ? { ...t, status } : t)));
  }
}
