import { Component, input, output } from '@angular/core';
import { NgTemplateOutlet, UpperCasePipe } from '@angular/common';
import { Task } from './task';

@Component({
  selector: 'app-task-list',
  imports: [NgTemplateOutlet, UpperCasePipe],
  templateUrl: './task-list.html',
})
export class TaskList {
  readonly tasks = input.required<Task[]>();
  readonly selectedId = input<number | null>(null);
  readonly selected = output<Task>();
}
