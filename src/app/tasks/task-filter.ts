import { Component, model } from '@angular/core';
import { TaskStatus } from './task';

@Component({
  selector: 'app-task-filter',
  template: `
    <fieldset class="flex flex-wrap gap-4 rounded border border-gray-300 px-2 py-1">
      <legend class="px-1 text-sm text-gray-500">Status</legend>
      @for (option of options; track option) {
        <label class="flex items-center gap-1">
          <input
            type="radio"
            name="status"
            [value]="option"
            [checked]="status() === option"
            (change)="status.set(option)"
          />
          @switch (option) {
            @case ('all') {
              All
            }
            @case ('todo') {
              To do
            }
            @case ('doing') {
              In progress
            }
            @default {
              Done
            }
          }
        </label>
      }
    </fieldset>
  `,
})
export class TaskFilter {
  readonly status = model<TaskStatus | 'all'>('all');
  protected readonly options = ['all', 'todo', 'doing', 'done'] as const;
}
