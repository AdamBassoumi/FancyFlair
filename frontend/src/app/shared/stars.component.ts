import { Component, Input } from '@angular/core';

/** Five stars, filled up to the rating. */
@Component({
  selector: 'app-stars',
  standalone: true,
  template: `
    <span class="stars" role="img" [attr.aria-label]="rating.toFixed(1) + ' out of 5 stars'">
      <span class="full" [style.width.%]="rating * 20"></span>
    </span>
  `,
})
export class StarsComponent {
  @Input() rating = 0;
}
