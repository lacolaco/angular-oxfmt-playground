import { NgTemplateOutlet } from '@angular/common';
import { Component, Directive, inject, input } from '@angular/core';
import { TaskStep } from './task';

@Directive({ selector: 'ng-container[appChecklistTone]' })
export class ChecklistTone {
  readonly appChecklistTone = input<'neutral' | 'attention'>('neutral');
}

@Component({
  selector: 'app-task-checklist',
  imports: [NgTemplateOutlet],
  template: `
    <ng-template #node let-steps>
      <ul class="list-inside list-disc space-y-1 pl-3">
        @for (step of steps; track step.title) {
          <li>
            {{ step.title }}
            @if (step.children?.length) {
              <ng-container
                *ngTemplateOutlet="
                  node;
                  context: { $implicit: step.children };
                  injector: 'outlet'
                "
              />
            }
          </li>
        }
      </ul>
    </ng-template>

    <section
      class="mt-3 text-sm"
      [class.text-amber-800]="tone?.appChecklistTone() === 'attention'"
    >
      <h3 class="font-semibold">Release checklist</h3>
      <ng-container *ngTemplateOutlet="node; context: { $implicit: steps() }" />
    </section>
  `,
})
export class TaskChecklist {
  readonly steps = input.required<readonly TaskStep[]>();
  protected readonly tone = inject(ChecklistTone, { optional: true });
}
