/* eslint-disable @typescript-eslint/no-unsafe-function-type */
export class SimpleEventEmitter {
  private listeners: Record<string, Function[]> = {};

  on(event: string, callback: Function): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback?: Function): void {
    if (!this.listeners[event]) {
      return;
    }

    if (callback) {
      // Remove specific callback
      const index = this.listeners[event].indexOf(callback);
      if (index > -1) {
        this.listeners[event].splice(index, 1);
      }

      // Clean up empty event arrays
      if (this.listeners[event].length === 0) {
        delete this.listeners[event];
      }
    } else {
      // Remove all listeners for this event
      delete this.listeners[event];
    }
  }

  emit(event: string, ...args: unknown[]): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach((callback) => callback(...args));
    }
  }
}
