import { Injectable } from '@angular/core';

export interface Notice {
  text: string;
  isError: boolean;
}

/** Short messages at the bottom of the screen. */
@Injectable({ providedIn: 'root' })
export class Notices {
  current: Notice | null = null;
  private timer?: ReturnType<typeof setTimeout>;

  success(text: string): void {
    this.show({ text, isError: false }, 4000);
  }

  error(text: string): void {
    this.show({ text, isError: true }, 8000);
  }

  close(): void {
    this.current = null;
  }

  private show(notice: Notice, duration: number): void {
    clearTimeout(this.timer);
    this.current = notice;
    this.timer = setTimeout(() => this.close(), duration);
  }
}
