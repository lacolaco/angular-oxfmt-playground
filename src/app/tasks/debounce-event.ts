import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import {
  EVENT_MANAGER_PLUGINS,
  EventManagerPlugin,
} from '@angular/platform-browser';

@Injectable()
class DebounceEventPlugin extends EventManagerPlugin {
  constructor() {
    super(inject(DOCUMENT));
  }

  override supports(eventName: string) {
    return /^\w+\.debounce\.\d+$/.test(eventName);
  }

  override addEventListener(
    element: HTMLElement,
    eventName: string,
    handler: (event: Event) => void,
    options?: AddEventListenerOptions,
  ) {
    const [event, , delay] = eventName.split('.');
    let timer: ReturnType<typeof setTimeout> | undefined;
    const listener = (value: Event) => {
      clearTimeout(timer);
      timer = setTimeout(() => handler(value), Number(delay));
    };
    element.addEventListener(event, listener, options);

    return () => {
      clearTimeout(timer);
      element.removeEventListener(event, listener, options);
    };
  }
}

export const boardEventPlugin = {
  provide: EVENT_MANAGER_PLUGINS,
  useClass: DebounceEventPlugin,
  multi: true,
};
