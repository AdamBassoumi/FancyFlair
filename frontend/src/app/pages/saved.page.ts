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
    <main class="wrap">
      <h1>Saved cards</h1>
      <div class="grid">
        <app-product-tile *ngFor="let product of saved" [product]="product"></app-product-tile>
      </div>
      <p *ngIf="products && !saved.length" class="empty">
        <strong>Nothing saved yet</strong>
        Use the heart on a card to keep it here. <a routerLink="/">Look at the cards</a>
      </p>

      <h2>Shops you follow</h2>
      <ul class="shops">
        <li *ngFor="let shop of session.me?.followedShops">
          <a [routerLink]="['/shops', shop.id]">{{ shop.name }}</a>
        </li>
      </ul>
      <p *ngIf="!session.me?.followedShops?.length" class="soft">You do not follow any shop yet.</p>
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
