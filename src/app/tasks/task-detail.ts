import { Component, Injector, inject, input, linkedSignal } from '@angular/core';
import {
  CurrencyPipe,
  DatePipe,
  JsonPipe,
  NgComponentOutlet,
  NgTemplateOutlet,
  TitleCasePipe,
  UpperCasePipe,
} from '@angular/common';
import { ClipboardCopyError } from './clipboard-copy-error';
import { Task, TaskStatus } from './task';
import { TaskStore } from './task-store';
import { TaskAvatar } from './task-avatar';
import { TaskComments } from './task-comments';
import { SchedulingGaps } from './scheduling-gaps';
import { PlanningNote, PriorityNote } from './planning-notes';
import { TaskPanel } from './task-panel';
import { TaskPlan } from './task-plan';

type ClipboardState =
  | { kind: 'idle' | 'copying' | 'copied' }
  | { kind: 'failed'; error: ClipboardCopyError };

@Component({
  selector: 'app-task-detail',
  imports: [
    CurrencyPipe,
    DatePipe,
    JsonPipe,
    NgComponentOutlet,
    NgTemplateOutlet,
    TitleCasePipe,
    UpperCasePipe,
    TaskAvatar,
    TaskComments,
    SchedulingGaps,
    TaskPanel,
    TaskPlan,
  ],
  templateUrl: './task-detail.html',
})
export class TaskDetail {
  readonly task = input.required<Task>();
  protected readonly store = inject(TaskStore);
  protected readonly detailInjector = inject(Injector);
  protected readonly hourlyRate = 8000;
  protected readonly planningNote = PlanningNote;
  protected readonly priorityNote = PriorityNote;
  protected readonly dateType = Date;
  protected readonly statusLabels: Record<TaskStatus, string> = {
    todo: 'To do',
    doing: 'In progress',
    done: 'Done',
  };
  protected showAdvice = false;
  protected readonly clipboard = linkedSignal<number, ClipboardState>({
    source: () => this.task().id,
    computation: () => ({ kind: 'idle' }),
  });

  protected joinTags(...tags: string[]) {
    return tags.join(', ');
  }

  protected accessibleLabel(parts: TemplateStringsArray, title: string) {
    return parts[0] + title + parts[1];
  }

  protected clipboardBusy() {
    const state = this.clipboard();
    if (state.kind === 'failed') throw state.error;
    return state.kind === 'copying';
  }

  protected isClipboardDenied(error: unknown) {
    return (
      error instanceof ClipboardCopyError &&
      error.cause instanceof DOMException &&
      error.cause.name === 'NotAllowedError'
    );
  }

  protected async copyTitle() {
    const { title } = this.task();
    const attempt: ClipboardState = { kind: 'copying' };
    this.clipboard.set(attempt);
    try {
      await navigator.clipboard.writeText(title);
      if (this.clipboard() === attempt) this.clipboard.set({ kind: 'copied' });
    } catch (error) {
      // Defer synchronous failures too, so the retry can reset the boundary first.
      await Promise.resolve();
      if (this.clipboard() === attempt)
        this.clipboard.set({ kind: 'failed', error: new ClipboardCopyError(error) });
    }
  }

  protected changeStatus(status: TaskStatus) {
    this.store.setStatus(this.task().id, status);
  }
}
