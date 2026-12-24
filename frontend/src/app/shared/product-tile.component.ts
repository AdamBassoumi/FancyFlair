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
  imports: [CurrencyPipe, IconComponent, NgIf, PaperCardComponent, RouterLink, StarsComponent],
  template: `
    <a class="opens" [routerLink]="['/products', product.id]">
      <app-paper-card [image]="product.image">
        <span>by<br />{{ product.shopName }}</span>
      </app-paper-card>
      <h3>{{ product.name }}</h3>
    </a>
    <p class="line">
      <strong>{{ product.price | currency }}</strong>
      <span *ngIf="product.rating as rating; else unrated" class="rating">
        <app-stars [rating]="rating"></app-stars> {{ product.reviewCount }}
      </span>
      <ng-template #unrated><span class="soft small">No reviews yet</span></ng-template>
    </p>
    <button
      class="heart"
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
