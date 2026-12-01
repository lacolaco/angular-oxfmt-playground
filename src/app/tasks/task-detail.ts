import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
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
import { PlanningGuidance, PlanningNote, PriorityNote } from './planning-notes';
import { TaskPanel } from './task-panel';
import { TaskPlan } from './task-plan';
import { ChecklistTone, TaskChecklist } from './task-checklist';
import { TaskExport } from './task-export';

@Directive({ selector: '[appCanPlan]' })
class CanPlan {
  constructor() {
    const task = inject(TaskDetail).task;
    const view = inject(TemplateRef);
    const container = inject(ViewContainerRef);
    effect(() => {
      if (task().status === 'done') {
        container.clear();
      } else if (!container.length) {
        container.createEmbeddedView(view);
      }
    });
  }
}

type ClipboardState =
  | { kind: 'idle' }
  | { kind: 'copying' }
  | { kind: 'copied' }
  | { kind: 'failed'; error: ClipboardCopyError };

@Component({
  selector: 'app-task-detail',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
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
    CanPlan,
    ChecklistTone,
    TaskChecklist,
    TaskExport,
  ],
  host: { '(body:click)': 'closeReport($event)' },
  templateUrl: './task-detail.html',
})
export class TaskDetail {
  readonly task = input.required<Task>();
  protected readonly store = inject(TaskStore);
  protected readonly detailInjector = inject(Injector);
  protected readonly hourlyRate = 8000;
  private readonly guidance = viewChild(TemplateRef);
  private readonly report =
    viewChild.required<ElementRef<HTMLDetailsElement>>('report');
  private readonly destroy = inject(DestroyRef);
  protected readonly planningGuidance = PlanningGuidance;
  protected readonly guidanceContent = computed(() => {
    const fragment = this.guidance();
    if (!fragment) return [];
    const view = fragment.createEmbeddedView({});
    this.destroy.onDestroy(() => view.destroy());
    return [view.rootNodes];
  });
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

  protected closeReport(event: MouseEvent) {
    const report = this.report().nativeElement;
    if (
      report.open &&
      event.target instanceof Node &&
      !report.contains(event.target)
    ) {
      report.open = false;
    }
  }

  protected effortLabel(update: (effort: { hours: number }) => number) {
    return update({ hours: this.task().estimateHours });
  }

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
        this.clipboard.set({
          kind: 'failed',
          error: new ClipboardCopyError(error),
        });
    }
  }

  protected changeStatus(status: TaskStatus) {
    this.store.setStatus(this.task().id, status);
  }
}
