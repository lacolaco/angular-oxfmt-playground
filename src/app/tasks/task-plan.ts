import {
  Component,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { EffortPresets } from './effort-presets';
import { Task } from './task';
import { TaskStore } from './task-store';

interface EstimateCalculator {
  operand: string;
  open: boolean;
  session: { hours: number } | null;
}

@Component({
  selector: 'app-task-plan',
  imports: [DecimalPipe, EffortPresets, ReactiveFormsModule],
  templateUrl: './task-plan.html',
})
export class TaskPlan {
  readonly task = input.required<Task>();
  readonly workdayHours = input.required<number>();
  private readonly store = inject(TaskStore);
  protected readonly maxHours = 80;
  protected readonly plan = linkedSignal({
    source: () => this.task().id,
    computation: () => {
      const task = untracked(this.task);
      return new FormGroup({
        effort: new FormGroup({
          hours: new FormControl(task.estimateHours, {
            nonNullable: true,
            validators: [
              Validators.required,
              Validators.min(0),
              Validators.max(this.maxHours),
            ],
          }),
        }),
        tags: new FormArray(task.tags.map((tag) => this.tagControl(tag))),
      });
    },
  });

  protected readonly calculator = linkedSignal<number, EstimateCalculator>({
    source: () => this.task().id,
    computation: () => ({ operand: '2', open: false, session: null }),
  });
  protected readonly tagLimit = 5;

  protected canApplyEstimate(hours: number) {
    return hours >= 0 && hours <= this.maxHours && hours % 0.25 === 0;
  }

  protected setHours(value: number) {
    const hours = this.plan().controls.effort.controls.hours;
    hours.setValue(value);
    hours.markAsDirty();
  }

  protected adjustHours(delta: number) {
    const hours = this.plan().controls.effort.controls.hours.value ?? 0;
    this.setHours(Math.min(this.maxHours, Math.max(0, hours + delta)));
  }

  protected addTag() {
    this.plan().controls.tags.push(this.tagControl(''));
    this.plan().markAsDirty();
  }

  protected removeTag(index: number) {
    this.plan().controls.tags.removeAt(index);
    this.plan().markAsDirty();
  }

  protected save() {
    const plan = this.plan();
    if (plan.invalid) return;

    const { effort, tags } = plan.getRawValue();
    this.store.updatePlan(this.task().id, {
      estimateHours: effort.hours,
      tags: [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))],
    });
    plan.markAsPristine();
  }

  private tagControl(value: string) {
    return new FormControl(value, {
      nonNullable: true,
      validators: Validators.pattern(/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u),
    });
  }
}
