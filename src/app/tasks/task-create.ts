import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Task, TaskPriority } from './task';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-task-create',
  imports: [FormField, FormRoot],
  templateUrl: './task-create.html',
})
export class TaskCreate {
  private readonly store = inject(TaskStore);
  private readonly injector = inject(Injector);
  private readonly titleInput =
    viewChild.required<ElementRef<HTMLInputElement>>('taskTitle');
  readonly created = output<Task>();
  protected readonly priorities: readonly TaskPriority[] = [
    'normal',
    'high',
    'low',
  ];
  protected readonly draft = signal<{ title: string; priority: TaskPriority }>({
    title: '',
    priority: 'normal',
  });
  protected readonly taskForm = form(
    this.draft,
    (fields) => required(fields.title),
    {
      submission: {
        action: async (fields) => {
          const { title, priority } = fields().value();
          if (!title.trim()) {
            return { kind: 'blankTitle', message: 'Enter a task title.' };
          }
          this.created.emit(this.store.add(title.trim(), priority));
          this.taskForm().reset({ title: '', priority: 'normal' });
          return undefined;
        },
      },
    },
  );

  focusTitle() {
    afterNextRender(() => this.titleInput().nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
