import { Component, computed, input } from '@angular/core';
import { Task } from './task';

@Component({
  selector: 'app-export-legend',
  template: `
    Fixed-width columns use spaces for alignment.
  `,
})
class ExportLegend {}

@Component({
  selector: 'app-task-export',
  imports: [ExportLegend],
  preserveWhitespaces: true,
  host: { ngSkipHydration: 'true', class: 'block' },
  templateUrl: './task-export.html',
})
export class TaskExport {
  readonly task = input.required<Task>();
  protected readonly hours = computed(() =>
    new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(
      this.task().estimateHours,
    ),
  );
}
