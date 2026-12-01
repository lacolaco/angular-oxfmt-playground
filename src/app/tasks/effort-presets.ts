import {
  Component,
  Directive,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
  output,
} from '@angular/core';

interface PresetContext {
  $implicit: number;
  appEffortStepsOf: readonly number[];
  index: number;
}

@Directive({ selector: '[appEffortSteps]' })
class EffortSteps {
  readonly appEffortStepsOf = input.required<readonly number[]>();
  private readonly template = inject<TemplateRef<PresetContext>>(TemplateRef);
  private readonly container = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      const steps = this.appEffortStepsOf();
      this.container.clear();
      steps.forEach((hours, index) => {
        this.container.createEmbeddedView(this.template, {
          $implicit: hours,
          appEffortStepsOf: steps,
          index,
        });
      });
    });
  }

  static ngTemplateContextGuard(
    _directive: EffortSteps,
    context: unknown,
  ): context is PresetContext {
    return true;
  }
}

@Component({
  selector: 'app-effort-presets',
  imports: [EffortSteps],
  host: { class: 'flex flex-wrap gap-2 text-sm' },
  template: `
    <button
      *appEffortSteps="let hours of [1, 2, 4] as steps; index as i"
      type="button"
      class="rounded border px-2"
      [aria-label]="
        hours + ' hour preset (' + (i + 1) + ' of ' + steps.length + ')'
      "
      (click)="selected.emit(hours)"
    >
      {{ hours }} h
    </button>
  `,
})
export class EffortPresets {
  readonly selected = output<number>();
}
