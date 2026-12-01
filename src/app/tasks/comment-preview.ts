import {
  Directive,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { TaskComment } from './task-store';

interface PreviewContext {
  $implicit: TaskComment;
  appCommentPreviewOf: readonly TaskComment[];
  index: number;
}

@Directive({ selector: '[appCommentPreview]' })
export class CommentPreview {
  readonly appCommentPreviewOf = input.required<readonly TaskComment[]>();
  readonly appCommentPreviewAfter = input.required<number>();
  readonly appCommentPreviewTrackBy =
    input.required<(comment: TaskComment) => number>();
  private readonly template = inject<TemplateRef<PreviewContext>>(TemplateRef);
  private readonly views = inject(ViewContainerRef);
  private key?: number;
  private view?: EmbeddedViewRef<PreviewContext>;

  constructor() {
    effect(() => {
      const index = this.appCommentPreviewAfter();
      const comments = this.appCommentPreviewOf();
      const comment = comments.at(index);
      const key = comment && this.appCommentPreviewTrackBy()(comment);
      if (key !== this.key) {
        this.views.clear();
        this.view =
          comment &&
          this.views.createEmbeddedView(this.template, {
            $implicit: comment,
            appCommentPreviewOf: comments,
            index,
          });
        this.key = key;
      } else if (comment && this.view) {
        this.view.context.$implicit = comment;
        this.view.context.appCommentPreviewOf = comments;
        this.view.context.index = index;
        this.view.markForCheck();
      }
    });
  }

  static ngTemplateContextGuard(
    _directive: CommentPreview,
    context: unknown,
  ): context is PreviewContext {
    return true;
  }
}
