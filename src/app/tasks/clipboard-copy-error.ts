import { ErrorHandler } from '@angular/core';

export class ClipboardCopyError extends Error {
  constructor(cause: unknown) {
    super('Select the task title and copy it manually.', { cause });
  }
}

export class BoardErrorHandler extends ErrorHandler {
  override onViewError(error: Error) {
    if (!(error instanceof ClipboardCopyError)) this.handleError(error);
  }
}
