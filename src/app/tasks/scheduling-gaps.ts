import {
  Directive,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { Task } from './task';

interface SchedulingGapsContext {
  $implicit: readonly string[];
  appSchedulingGaps: readonly string[];
}

@Directive({ selector: '[appSchedulingGaps]' })
export class SchedulingGaps {
  readonly appSchedulingGaps = input<Task | undefined, Task | ''>(undefined, {
    transform: (task) => (task === '' ? undefined : task),
  });
  readonly appSchedulingGapsFrom = input<Task>();
  private readonly template =
    inject<TemplateRef<SchedulingGapsContext>>(TemplateRef);
  private readonly views = inject(ViewContainerRef);
  private view?: EmbeddedViewRef<SchedulingGapsContext>;
  private readonly gaps = computed(() => {
    const current = this.appSchedulingGaps() ?? this.appSchedulingGapsFrom();
    if (!current || current.status === 'done' || current.estimateHours <= 0)
      return [];
    const gaps: string[] = [];
    if (!current.assignee) gaps.push('an assignee');
    if (!current.dueDate) gaps.push('a due date');
    return gaps;
  });

  constructor() {
    effect(() => {
      const gaps = this.gaps();
      if (!gaps.length) {
        this.views.clear();
        this.view = undefined;
      } else if (this.view) {
        this.view.context.$implicit = gaps;
        this.view.context.appSchedulingGaps = gaps;
        this.view.markForCheck();
      } else {
        this.view = this.views.createEmbeddedView(this.template, {
          $implicit: gaps,
          appSchedulingGaps: gaps,
        });
      }
    });
  }

  static ngTemplateContextGuard(
    _directive: SchedulingGaps,
    context: unknown,
  ): context is SchedulingGapsContext {
    return true;
  }
}
