import { Component, input } from '@angular/core';

@Component({
  selector: 'app-task-avatar',
  template: `
    <img
      class="size-6 rounded-full"
      src="avatar.svg"
      alt="Avatar for {{ name() }}"
      width="24"
      height="24"
    />
  `,
})
export class TaskAvatar {
  readonly name = input.required<string>();
}
