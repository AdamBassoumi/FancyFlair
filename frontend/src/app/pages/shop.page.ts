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
      <section class="-mt-px overflow-x-clip bg-turquoise">
        <div class="wrap flex min-h-52 flex-col items-start justify-between gap-8 pb-10 pt-4 wide:flex-row wide:items-center">
          <div>
            <h1 class="text-[length:clamp(2rem,5vw,3rem)] leading-none tracking-[-0.035em]">{{ shop.name }}</h1>
            <p class="text mt-[1.1rem] max-w-[50ch] text-lg">{{ shop.description }}</p>
            <p class="mt-[1.1rem] max-w-[34ch] text-[0.9rem]">Open since {{ shop.openedOn | date: 'MMMM y' }}</p>
          </div>
          <a *ngIf="session.me?.shopId === shop.id; else follow" class="btn" routerLink="/my-shop">Manage my shop</a>
          <ng-template #follow>
            <button class="btn" [attr.aria-pressed]="session.isFollowing(shop.id)" (click)="session.toggleFollow(shop.id)">
              {{ session.isFollowing(shop.id) ? 'Following' : 'Follow this shop' }}
            </button>
          </ng-template>
        </div>
      </section>
      <main class="wrap pb-16 pt-8">
        <div class="cards">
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
