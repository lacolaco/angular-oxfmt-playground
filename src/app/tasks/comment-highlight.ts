import { Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'hovered.set(true)',
    '(mouseleave)': 'hovered.set(false)',
    '[style.background-color]': 'hovered() ? "var(--comment-highlight)" : null',
    '[style.--comment-highlight]': 'appHighlight()',
  },
})
export class CommentHighlight {
  readonly appHighlight = input.required<string>();
  protected readonly hovered = signal(false);
}
