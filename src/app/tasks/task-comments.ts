import { Component, inject, input, linkedSignal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { CommentHighlight } from './comment-highlight';
import { CommentPreview } from './comment-preview';
import { TaskComment, TaskStore } from './task-store';

@Component({
  selector: 'app-task-comments',
  imports: [
    CommentHighlight,
    CommentPreview,
    DatePipe,
    FormsModule,
    SlicePipe,
    UpperCasePipe,
  ],
  templateUrl: './task-comments.html',
})
export class TaskComments {
  readonly taskId = input.required<number>();
  private readonly store = inject(TaskStore);
  protected readonly comments = this.store.comments;
  protected readonly draft = linkedSignal({
    source: this.taskId,
    computation: () => '',
  });
  protected readonly author = linkedSignal({
    source: this.taskId,
    computation: () => '',
  });
  protected readonly pagination = linkedSignal({
    source: this.taskId,
    computation: () => ({ limit: 2 }),
  });

  protected readonly commentKey = (comment: TaskComment) => comment.id;

  protected post(form: NgForm) {
    const message = this.draft().trim();
    if (form.invalid || !message) return;
    this.store.addComment(this.taskId(), message, this.author().trim());
    form.resetForm({ message: '', author: this.author() });
  }

  protected fitMessage(input: HTMLTextAreaElement) {
    input.style.height = Math.max(60, input.scrollHeight) + 'px';
  }
}
