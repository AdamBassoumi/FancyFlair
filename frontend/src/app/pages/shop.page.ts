import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';

import { Api } from '../core/api.service';
import { Shop } from '../core/models';
import { Session } from '../core/session.service';
import { ProductTileComponent } from '../shared/product-tile.component';
import { MissingPage } from './missing.page';

@Component({
  standalone: true,
  imports: [DatePipe, MissingPage, NgFor, NgIf, ProductTileComponent, RouterLink],
  template: `
    <app-missing *ngIf="shop === null"></app-missing>
    <ng-container *ngIf="shop as shop">
      <section class="hero short">
        <div class="wrap">
          <div>
            <h1>{{ shop.name }}</h1>
            <p class="text">{{ shop.description }}</p>
            <p class="small">Open since {{ shop.openedOn | date: 'MMMM y' }}</p>
          </div>
          <a *ngIf="session.me?.shopId === shop.id; else follow" class="button" routerLink="/my-shop">Manage my shop</a>
          <ng-template #follow>
            <button class="button" [attr.aria-pressed]="session.isFollowing(shop.id)" (click)="session.toggleFollow(shop.id)">
              {{ session.isFollowing(shop.id) ? 'Following' : 'Follow this shop' }}
            </button>
          </ng-template>
        </div>
      </section>
      <main class="wrap">
        <div class="grid">
          <app-product-tile *ngFor="let product of shop.products" [product]="product"></app-product-tile>
        </div>
        <p *ngIf="!shop.products.length" class="empty">
          <strong>The shelves are still empty</strong>Follow the shop and come back later.
        </p>
      </main>
    </ng-container>
  `,
})
export class ShopPage implements OnInit {
  /** Undefined while loading, null when the shop does not exist. */
  shop?: Shop | null;

  constructor(
    public session: Session,
    private api: Api,
    private route: ActivatedRoute,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) => this.api.shop(id).pipe(catchError(() => of(null)))),
      )
      .subscribe((shop) => {
        this.shop = shop;
        this.title.setTitle(`${shop?.name ?? 'Not found'} - FancyFlair`);
      });
  }
}
