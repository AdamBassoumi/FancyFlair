import { NgClass, NgIf } from '@angular/common';
import { Component } from '@angular/core';

import { Notices } from '../core/notices.service';

@Component({
  selector: 'app-notices',
  standalone: true,
  imports: [NgClass, NgIf],
  template: `
    <div aria-live="polite">
      <p
        *ngIf="notices.current as notice"
        class="fixed bottom-5 left-1/2 z-10 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-4 rounded-lg py-[0.6rem] pl-[1.1rem] pr-3 text-white"
        [ngClass]="notice.isError ? 'bg-coral-dark' : 'bg-ink'"
      >
        {{ notice.text }} <button class="min-h-9 px-1.5 underline" (click)="notices.close()">Close</button>
      </p>
    </div>
  `,
})
export class NoticesComponent {
  constructor(public notices: Notices) {}
}
