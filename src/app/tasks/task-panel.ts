import { Component } from '@angular/core';

@Component({
  selector: 'app-task-panel',
  template: `
    <section class="space-y-2">
      <header class="flex flex-wrap items-baseline justify-between gap-2">
        <ng-content select="h2"
          ><h2 class="text-lg font-bold">Task details</h2></ng-content
        >
        <ng-content select="[panel-actions]" />
      </header>
      <ng-content select="dl" />
      <ng-content />
      <footer class="text-sm text-gray-600">
        <ng-content select=".panel-footer" />
      </footer>
    </section>
  `,
})
export class TaskPanel {}
