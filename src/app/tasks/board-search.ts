import { UpperCasePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  HostAttributeToken,
  HostBinding,
  HostListener,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'button[appBoardDensity]',
  host: {
    '[class.active]': 'checked()',
    '[style.background]': `checked() ? 'var(--color-indigo-100)' : 'var(--color-white)'`,
    '[style.--board-focus]': 'accent()',
    '[tabIndex]': 'disabled() ? -1 : 0',
    '[disabled]': 'disabled()',
    '[attr.aria-pressed]': 'checked()',
    '(click)': 'toggle()',
    '(keydown)': 'keepSpaceLocal($event)',
    '(keydown.code.Enter)': 'activate($event)',
  },
  template: ` <ng-content /> `,
})
class BoardDensity {
  readonly checked = model(false);
  readonly disabled = input(false);
  protected readonly accent = input('var(--color-indigo-600)');

  protected toggle() {
    if (!this.disabled()) this.checked.update((value) => !value);
  }

  protected activate(event: Event) {
    event.preventDefault();
    if (event instanceof KeyboardEvent && !event.repeat) this.toggle();
  }

  protected keepSpaceLocal(event: KeyboardEvent) {
    if (event.code === 'Space') event.stopPropagation();
  }
}

@Component({
  selector: 'app-search-reset',
  host: {
    '(click.debounce.500)': 'reset.emit()',
  },
  template: `
    <button
      type="button"
      [class.font-semibold]="variation === 'primary'"
      class="rounded border border-gray-300 px-2 py-1 text-sm focus-visible:outline-[var(--board-accent)]"
    >
      Clear search
    </button>
  `,
})
class SearchReset {
  protected readonly variation = inject(new HostAttributeToken('variation'));
  readonly reset = output<void>();
}

@Component({
  selector: 'app-search-status',
  imports: [UpperCasePipe],
  template: `
    @if (!query()) {
      <span>{{ 'No search applied' }}</span>
    } @else {
      <span>{{
        enabled()
          ? 'Search: ' + (query() | uppercase)
          : ('Choose a search field' | uppercase)
      }}</span>
    }
  `,
})
class SearchStatus {
  readonly query = input.required<string>();
  readonly enabled = input.required<boolean>();
}

@Component({
  selector: '.board-shortcut',
  template: ` <ng-content /> `,
})
class BoardShortcut {}

export interface SearchFields {
  title: boolean;
  tags: boolean;
}

@Component({
  selector: 'app-board-search',
  imports: [
    BoardDensity,
    BoardShortcut,
    ReactiveFormsModule,
    SearchReset,
    SearchStatus,
  ],
  host: {
    class: 'group/search mb-3 block text-sm',
    '(window:click)': 'closeOnBackdrop($event)',
    '(document:click)': 'closeSearchFields($event)',
    '(document:keydown.escape)': 'closeShortcuts()',
  },
  templateUrl: './board-search.html',
})
export class BoardSearch {
  readonly query = model('');
  readonly compact = model(false);
  protected readonly field = new FormControl('', { nonNullable: true });
  readonly fieldsChange = output<SearchFields>();
  protected readonly fields = new FormArray([
    new FormControl(true, { nonNullable: true }),
    new FormControl(true, { nonNullable: true }),
  ]);
  protected readonly shortcuts = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly searchField =
    viewChild.required<ElementRef<HTMLInputElement>>('searchField');

  private readonly searchFields =
    viewChild.required<ElementRef<HTMLDetailsElement>>('searchFields');

  @HostBinding('attr.data-searching')
  protected get searching() {
    return this.query() ? 'true' : null;
  }

  @HostListener('keydown', ['$event'])
  protected cancelSearch(event: KeyboardEvent) {
    const field = this.searchField().nativeElement;
    if (
      event.key === 'Escape' &&
      event.target === field &&
      (field.value || this.query())
    ) {
      event.preventDefault();
      this.clear();
    }
  }

  protected searchFrom(field: HTMLInputElement) {
    this.query.set(field.value.trim());
  }

  clear(focus = true) {
    this.field.reset();
    this.query.set('');
    if (focus) this.searchField().nativeElement.focus();
  }

  protected updateFields() {
    const [title, tags] = this.fields.getRawValue();
    this.fieldsChange.emit({ title, tags });
  }

  protected closeShortcuts() {
    this.shortcuts.set(false);
  }

  protected closeSearchFields(event: MouseEvent) {
    const fields = this.searchFields().nativeElement;
    if (
      fields.open &&
      event.target instanceof Node &&
      !fields.contains(event.target)
    ) {
      fields.open = false;
    }
  }

  protected closeOnBackdrop(event: MouseEvent) {
    if (
      event.target instanceof Node &&
      !this.host.nativeElement.contains(event.target)
    ) {
      this.closeShortcuts();
    }
  }

  focusFromShortcut(): false {
    this.searchField().nativeElement.focus();
    return false;
  }
}
