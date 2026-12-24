import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Api } from '../core/api.service';
import { ProductSummary, Shop } from '../core/models';
import { Notices } from '../core/notices.service';
import { Session } from '../core/session.service';
import { IconComponent } from '../shared/icon.component';
import { StarsComponent } from '../shared/stars.component';

@Component({
  standalone: true,
  imports: [CurrencyPipe, IconComponent, NgFor, NgIf, RouterLink, StarsComponent],
  template: `
    <main *ngIf="shop as shop" class="wrap pb-16 pt-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>{{ shop.name }}</h1>
          <a [routerLink]="['/shops', shop.id]">See it as a visitor</a>
        </div>
        <a class="btn btn-main" routerLink="new"><app-icon name="plus"></app-icon> Add a card</a>
      </div>
      <ul>
        <li
          *ngFor="let product of shop.products"
          class="grid grid-cols-[3.75rem_1fr] items-center gap-5 border-t border-line py-[0.9rem] tile:grid-cols-[3.75rem_1fr_auto]"
        >
          <img class="aspect-[5/7] w-[3.75rem] rounded-sm object-cover" [src]="product.image" alt="" />
          <div>
            <a class="font-display text-[1.1rem] font-semibold leading-[normal] text-ink" [routerLink]="['/products', product.id]">{{ product.name }}</a>
            <p class="rating text-sm">
              {{ product.price | currency }}
              <app-stars *ngIf="product.rating as rating" [rating]="rating"></app-stars>
              <span class="text-soft">{{ product.reviewCount || 'No' }} {{ product.reviewCount === 1 ? 'review' : 'reviews' }}</span>
            </p>
          </div>
          <div class="col-start-2 flex flex-wrap gap-[0.6rem] tile:col-start-auto">
            <a class="btn" [routerLink]="['edit', product.id]" [attr.aria-label]="'Edit ' + product.name">Edit</a>
            <button class="btn btn-danger" [attr.aria-label]="'Delete ' + product.name" (click)="remove(product)">Delete</button>
          </div>
        </li>
      </ul>
      <p *ngIf="!shop.products.length" class="empty">
        <strong>Your shop has no cards yet</strong>Add one and it appears on the home page straight away.
      </p>
    </main>
  `,
})
export class MyShopPage implements OnInit {
  shop?: Shop;

  constructor(
    private api: Api,
    private notices: Notices,
    private session: Session,
  ) {}

  ngOnInit(): void {
    this.api.shop(this.session.me!.shopId!).subscribe((shop) => (this.shop = shop));
  }

  remove(product: ProductSummary): void {
    if (!confirm(`Delete “${product.name}” and its reviews? This cannot be undone.`)) {
      return;
    }
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.notices.success(`“${product.name}” is deleted.`);
        this.ngOnInit();
      },
      error: () => {},
    });
  }
}
