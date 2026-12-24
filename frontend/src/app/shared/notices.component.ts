import { NgIf } from '@angular/common';
import { Component } from '@angular/core';

import { Notices } from '../core/notices.service';

@Component({
  selector: 'app-notices',
  standalone: true,
  imports: [NgIf],
  template: `
    <div aria-live="polite">
      <p *ngIf="notices.current as notice" class="notice" [class.error]="notice.isError">
        {{ notice.text }} <button (click)="notices.close()">Close</button>
      </p>
    </div>
  `,
})
export class NoticesComponent {
  constructor(public notices: Notices) {}
}
