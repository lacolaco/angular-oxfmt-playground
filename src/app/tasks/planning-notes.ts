import { Component, inject, input } from '@angular/core';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-planning-guidance',
  template: `
    <div class="rounded bg-indigo-50 p-2 text-sm text-indigo-800">
      <ng-content />
      <p>{{ openTasks() }} tasks on the board remain open on this board.</p>
    </div>
  `,
})
export class PlanningGuidance {
  private readonly store = inject(TaskStore);
  protected openTasks() {
    return this.store.tasks().length - this.store.doneCount();
  }
}

@Component({
  selector: 'app-priority-note',
  template: `
    <p class="rounded bg-red-50 p-2 text-sm text-red-800">
      Prioritize {{ title() }} when planning the next work session.
    </p>
  `,
})
export class PriorityNote {
  readonly title = input('');
}

@Component({
  selector: 'app-planning-note',
  template: `
    <p class="rounded bg-indigo-50 p-2 text-sm text-indigo-800">
      Estimates use working hours. Review them before assigning a due date.
    </p>
  `,
})
export class PlanningNote {}
