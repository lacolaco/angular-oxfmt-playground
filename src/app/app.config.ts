import {
  ApplicationConfig,
  ErrorHandler,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { boardEventPlugin } from './tasks/debounce-event';
import { routes } from './app.routes';
import { BoardErrorHandler } from './tasks/clipboard-copy-error';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    boardEventPlugin,
    { provide: ErrorHandler, useClass: BoardErrorHandler },
  ],
};
