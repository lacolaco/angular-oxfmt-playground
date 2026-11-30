import { Component, inject, input } from '@angular/core';
import { CurrencyPipe, DatePipe, JsonPipe } from '@angular/common';
import { Task, TaskStatus } from './task';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-task-detail',
  imports: [CurrencyPipe, DatePipe, JsonPipe],
  templateUrl: './task-detail.html',
})
export class TaskDetail {
  readonly task = input.required<Task>();
  protected readonly store = inject(TaskStore);
  protected readonly hourlyRate = 8000;

  protected changeStatus(status: TaskStatus) {
    this.store.setStatus(this.task().id, status);
  }
}
