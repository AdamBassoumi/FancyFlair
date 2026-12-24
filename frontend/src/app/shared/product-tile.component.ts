import { CurrencyPipe, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ProductSummary } from '../core/models';
import { Session } from '../core/session.service';
import { IconComponent } from './icon.component';
import { PaperCardComponent } from './paper-card.component';
import { StarsComponent } from './stars.component';

@Component({
  selector: 'app-product-tile',
  standalone: true,
  host: { class: 'relative block' },
  imports: [CurrencyPipe, IconComponent, NgIf, PaperCardComponent, RouterLink, StarsComponent],
  template: `
    <a class="group/card text-ink no-underline" [routerLink]="['/products', product.id]">
      <app-paper-card [image]="product.image">
        <span>by<br />{{ product.shopName }}</span>
      </app-paper-card>
      <h3 class="mb-[0.15rem] mr-12 mt-4 group-hover/card:underline">{{ product.name }}</h3>
    </a>
    <p class="flex flex-wrap items-center gap-x-3 pr-11">
      <strong>{{ product.price | currency }}</strong>
      <span *ngIf="product.rating as rating; else unrated" class="rating">
        <app-stars [rating]="rating"></app-stars> {{ product.reviewCount }}
      </span>
      <ng-template #unrated><span class="text-sm text-soft">No reviews yet</span></ng-template>
    </p>
    <button
      class="group absolute bottom-[0.6rem] right-0 grid h-11 w-11 place-items-center text-soft hover:text-coral"
      [attr.aria-pressed]="session.hasWished(product.id)"
      [attr.aria-label]="'Save ' + product.name"
      (click)="session.toggleWish(product.id)"
    >
      <app-icon name="heart"></app-icon>
    </button>
  `,
})
export class ProductTileComponent {
  @Input() product!: ProductSummary;

  constructor(public session: Session) {}
}
