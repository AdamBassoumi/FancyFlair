import { Component, Input } from '@angular/core';

/** Five stars, filled up to the rating. */
@Component({
  selector: 'app-stars',
  standalone: true,
  template: `
    <span class="stars block h-[1.1rem] w-[5.5rem] bg-line" role="img" [attr.aria-label]="rating.toFixed(1) + ' out of 5 stars'">
      <span class="block h-full bg-star" [style.width.%]="rating * 20"></span>
    </span>
  `,
})
export class StarsComponent {
  @Input() rating = 0;
}
