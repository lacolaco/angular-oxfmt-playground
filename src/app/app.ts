import { Component, computed, inject, signal } from '@angular/core';
import { TaskCreate } from './tasks/task-create';
import { TaskDetail } from './tasks/task-detail';
import { TaskFilter } from './tasks/task-filter';
import { TaskList } from './tasks/task-list';
import { Task, TaskStatus } from './tasks/task';
import { TaskStore } from './tasks/task-store';
import { BoardSearch, SearchFields } from './tasks/board-search';
import { TaskSummary } from './tasks/task-summary';

@Component({
  selector: 'app-root',
  imports: [
    TaskCreate,
    TaskDetail,
    TaskFilter,
    TaskList,
    TaskSummary,
    BoardSearch,
  ],
  host: { class: 'mx-auto block max-w-5xl p-4 font-sans' },
  templateUrl: './app.html',
})
export class App {
  private readonly store = inject(TaskStore);
  protected showCreate = true;
  protected readonly status = signal<TaskStatus | 'all'>('all');
  protected readonly search = signal('');
  protected readonly searchFields = signal<SearchFields>({
    title: true,
    tags: true,
  });
  protected readonly compact = signal(false);
  protected readonly selectedId = signal<number | null>(null);
  protected readonly filtered = computed(() => {
    const status = this.status();
    const search = this.search().trim().toLowerCase();
    const fields = this.searchFields();
    return this.store
      .tasks()
      .filter(
        (task) =>
          (status === 'all' || task.status === status) &&
          (!search ||
            (fields.title && task.title.toLowerCase().includes(search)) ||
            (fields.tags &&
              task.tags.some((tag) => tag.toLowerCase().includes(search)))),
      );
  });
  protected readonly selected = computed(() =>
    this.store.tasks().find((t) => t.id === this.selectedId()),
  );

  protected selectTask(task: Task) {
    this.selectedId.set(task.id);
  }

  protected selectCreated(task: Task) {
    this.status.set('all');
    this.selectTask(task);
  }

  protected focusTaskList(section: HTMLElement): false {
    section.focus();
    return false;
  }
}
