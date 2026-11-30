import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Task board');
  });

  it('renders Tailwind variant and slash class bindings on a selected task', async () => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const board: HTMLElement = fixture.nativeElement;
    const firstTask = board.querySelector<HTMLElement>('[role="option"]')!;
    expect(firstTask.classList.contains('bg-red-500/10')).toBe(true);

    firstTask.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    await fixture.whenStable();

    expect(firstTask.classList.contains('md:flex-wrap')).toBe(true);
    expect(
      [...firstTask.querySelectorAll('div')].some((el) => el.classList.contains('md:flex')),
    ).toBe(true);
    expect(
      [...firstTask.querySelectorAll('span')].some((el) => el.classList.contains('bg-red-500/10')),
    ).toBe(true);
    expect(board.querySelector('h2')?.textContent).toContain('Write the release notes');
    expect(board.querySelector('img')?.alt).toBe('Avatar for Alice');
  });

  it('adds and selects a task with the Signal Form', async () => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const board: HTMLElement = fixture.nativeElement;
    const title = board.querySelector<HTMLInputElement>('app-task-create input')!;
    const taskTitle = 'Check the publish checklist';
    title.value = taskTitle;
    title.dispatchEvent(new Event('input', { bubbles: true }));
    board.querySelector<HTMLButtonElement>('app-task-create button')!.click();
    await fixture.whenStable();

    expect(board.querySelector('[aria-selected="true"]')?.textContent).toContain(taskTitle);
    expect(board.querySelector('h2')?.textContent).toContain(taskTitle);
    expect(title.value).toBe('');
  });

  it('saves estimates, validates tags, and posts comments in a deferred task detail', async () => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const board: HTMLElement = fixture.nativeElement;
    board.querySelector<HTMLElement>('[role="option"]')!.click();
    await fixture.whenStable();

    for (const block of await fixture.getDeferBlocks()) {
      await block.render(DeferBlockState.Complete);
    }
    await fixture.whenStable();

    const hours = board.querySelector<HTMLInputElement>('input[formControlName="hours"]')!;
    hours.value = '4';
    hours.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    board.querySelector<HTMLFormElement>('app-task-plan form')!.requestSubmit();
    await fixture.whenStable();
    expect(board.textContent).toMatch(/Effort budget:\s*4 h/);

    const discussion = board.querySelector<HTMLFormElement>('app-task-comments form')!;
    const message = discussion.querySelector('textarea')!;
    for (const text of ['Draft is ready.', 'I added the release date.', 'Ready for review.']) {
      message.value = text;
      message.dispatchEvent(new Event('input', { bubbles: true }));
      discussion.requestSubmit();
      await fixture.whenStable();
    }
    const displayedComments = () =>
      [...board.querySelectorAll('app-task-comments li p')].map((item) => item.textContent?.trim());
    expect(displayedComments()).toEqual(['Ready for review.', 'I added the release date.']);
    const more = [...board.querySelectorAll<HTMLButtonElement>('app-task-comments button')].find(
      (button) => button.textContent?.trim() === 'Show one more',
    )!;
    more.click();
    await fixture.whenStable();
    expect(displayedComments()).toEqual([
      'Ready for review.',
      'I added the release date.',
      'Draft is ready.',
    ]);
    expect(message.value).toBe('');

    const tag = board.querySelector<HTMLInputElement>('input[aria-label="Tag 1"]')!;
    tag.value = 'a!!';
    tag.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(
      board.querySelector<HTMLButtonElement>('app-task-plan button[type="submit"]')?.disabled,
    ).toBe(true);

    board.querySelectorAll<HTMLElement>('[role="option"]')[1].click();
    await fixture.whenStable();
    expect(board.querySelector('input[aria-label="Tag 1"]')).toBe(tag);
    expect(tag.value).toBe('review');
  });
});
