import { Component, computed, input } from '@angular/core';
import { AsyncPipe, DecimalPipe, LowerCasePipe } from '@angular/common';
import { fromEvent, map, merge, startWith } from 'rxjs';
import { Task } from './task';
import { CountTasks } from './count-tasks';

@Component({
  selector: 'app-task-summary',
  imports: [AsyncPipe, CountTasks, DecimalPipe, LowerCasePipe],
  templateUrl: './task-summary.html',
})
export class TaskSummary {
  readonly tasks = input.required<Task[]>();
  protected readonly offlineMessage$ = merge(
    fromEvent(window, 'online'),
    fromEvent(window, 'offline'),
  ).pipe(
    startWith(null),
    map(() =>
      navigator.onLine
        ? null
        : 'You’re offline. New panels may be unavailable.',
    ),
  );
  protected readonly totalHours = computed(() =>
    this.tasks().reduce((sum, t) => sum + t.estimateHours, 0),
  );
  protected readonly highest = computed(() => {
    const open = this.tasks().filter((task) => task.status !== 'done');
    if (open.some((task) => task.priority === 'high')) return 'HIGH';
    if (open.some((task) => task.priority === 'normal')) return 'NORMAL';
    return open.length ? 'LOW' : 'NONE';
  });
}
