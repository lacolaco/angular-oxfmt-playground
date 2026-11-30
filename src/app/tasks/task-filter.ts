import { Component, model } from '@angular/core';
import { TaskStatus } from './task';

@Component({
  selector: 'app-task-filter',
  template: `
    <fieldset class="filter">
      <legend>Status</legend>
      @for (option of options; track option) {
        <label>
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
