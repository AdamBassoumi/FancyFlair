import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Api } from '../core/api.service';
import { ProductSummary } from '../core/models';
import { Session } from '../core/session.service';
import { ProductTileComponent } from '../shared/product-tile.component';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, ProductTileComponent, RouterLink],
  template: `
    <main class="wrap pb-16 pt-8">
      <h1 class="mb-6">Saved cards</h1>
      <div class="cards">
        <app-product-tile *ngFor="let product of saved" [product]="product"></app-product-tile>
      </div>
      <p *ngIf="products && !saved.length" class="empty">
        <strong>Nothing saved yet</strong>
        Use the heart on a card to keep it here. <a routerLink="/">Look at the cards</a>
      </p>

      <h2 class="mb-3 mt-12">Shops you follow</h2>
      <ul class="flex flex-wrap gap-x-6 gap-y-2 font-display text-[1.1rem] font-semibold leading-[normal]">
        <li *ngFor="let shop of session.me?.followedShops">
          <a [routerLink]="['/shops', shop.id]">{{ shop.name }}</a>
        </li>
      </ul>
      <p *ngIf="!session.me?.followedShops?.length" class="text-soft">You do not follow any shop yet.</p>
    </main>
  `,
})
export class SavedPage implements OnInit {
  products?: ProductSummary[];

  constructor(
    public session: Session,
    private api: Api,
  ) {}

  ngOnInit(): void {
    this.api.products().subscribe((products) => (this.products = products));
  }

  get saved(): ProductSummary[] {
    return (this.products ?? []).filter((product) => this.session.hasWished(product.id));
  }
}
