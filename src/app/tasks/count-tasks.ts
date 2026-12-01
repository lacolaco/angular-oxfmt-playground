import { Pipe, PipeTransform } from '@angular/core';
import { Task } from './task';

@Pipe({ name: 'countTasks' })
export class CountTasks implements PipeTransform {
  transform(
    tasks: readonly Task[],
    predicate: (task: Task) => boolean,
  ): number {
    return tasks.filter(predicate).length;
  }
}
