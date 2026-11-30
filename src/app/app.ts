import { Component, computed, inject, signal } from '@angular/core';
import { TaskDetail } from './tasks/task-detail';
import { TaskFilter } from './tasks/task-filter';
import { TaskList } from './tasks/task-list';
import { TaskStatus } from './tasks/task';
import { TaskStore } from './tasks/task-store';
import { TaskSummary } from './tasks/task-summary';

@Component({
  selector: 'app-root',
  imports: [TaskDetail, TaskFilter, TaskList, TaskSummary],
  host: { class: 'mx-auto block max-w-5xl p-4 font-sans' },
  templateUrl: './app.html',
})
export class App {
  private readonly store = inject(TaskStore);
  protected readonly status = signal<TaskStatus | 'all'>('all');
  protected readonly selectedId = signal<number | null>(null);
  protected readonly filtered = computed(() => {
    const status = this.status();
    return this.store.tasks().filter((t) => status === 'all' || t.status === status);
  });
  protected readonly selected = computed(() =>
    this.store.tasks().find((t) => t.id === this.selectedId()),
  );
}
