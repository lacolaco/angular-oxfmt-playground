import {
  AnimationCallbackEvent,
  Component,
  Injector,
  inject,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet, SlicePipe, UpperCasePipe } from '@angular/common';
import { Task } from './task';

@Component({
  selector: 'app-task-list',
  imports: [NgTemplateOutlet, SlicePipe, UpperCasePipe],
  templateUrl: './task-list.html',
})
export class TaskList {
  readonly compact = input(false);
  readonly tasks = input.required<Task[]>();
  readonly selectedId = input<number | null>(null);
  readonly selected = output<Task>();
  protected readonly badgeInjector = inject(Injector);
  protected readonly rowEnter = 'motion-safe:animate-[task-in_150ms_ease-out]';
  protected readonly rowLeave = 'motion-safe:animate-[task-out_150ms_ease-in]';

  protected taskKey(task: Task) {
    return task.id;
  }

  protected revealIndicator(event: AnimationCallbackEvent) {
    this.animateIndicator(event, [0, 1]);
  }

  protected fadeIndicator(event: AnimationCallbackEvent) {
    this.animateIndicator(event, [1, 0]);
  }

  private animateIndicator(
    event: AnimationCallbackEvent,
    opacity: [number, number],
  ) {
    if (
      !event.target.animate ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      event.animationComplete();
      return;
    }
    const fade = event.target.animate({ opacity }, { duration: 120 });
    fade.finished.then(event.animationComplete, event.animationComplete);
  }
}
