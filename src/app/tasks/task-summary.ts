import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Task } from './task';

@Component({
  selector: 'app-task-summary',
  imports: [DecimalPipe],
  template: `
    @let total = tasks().length;
    @let urgency = highest();
    <p class="text-sm text-gray-600" [attr.aria-label]="'Summary of ' + total + ' tasks'">
      {total, plural, =0 {No tasks} =1 {One task} other {{{total}} tasks}} shown,
      {{ totalHours() | number: '1.0-1' }} hours estimated.
      {urgency, select, high {Some of them are urgent.} other {Nothing urgent.}}
    </p>
  `,
})
export class TaskSummary {
  readonly tasks = input.required<Task[]>();
  protected readonly totalHours = computed(() =>
    this.tasks().reduce((sum, t) => sum + t.estimateHours, 0),
  );
  protected readonly highest = computed(() =>
    this.tasks().some((t) => t.priority === 'high') ? 'high' : 'other',
  );
}
