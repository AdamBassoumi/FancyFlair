import { CurrencyPipe, DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Api } from '../core/api.service';
import { Product } from '../core/models';
import { Notices } from '../core/notices.service';
import { Session } from '../core/session.service';
import { IconComponent } from '../shared/icon.component';
import { PaperCardComponent } from '../shared/paper-card.component';
import { StarsComponent } from '../shared/stars.component';
import { MissingPage } from './missing.page';

@Component({
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe, FormsModule, IconComponent, MissingPage, NgClass, NgFor, NgIf, PaperCardComponent, RouterLink,
    StarsComponent,
  ],
  template: `
    <app-missing *ngIf="missing"></app-missing>
    <main *ngIf="product as product" class="wrap pb-16 pt-8">
      <div class="grid grid-cols-1 items-start gap-7 wide:grid-cols-[1.1fr_1fr] wide:gap-12">
        <div class="group/card grid place-items-center rounded-lg bg-turquoise px-5 py-8 wide:min-h-[30rem] wide:p-10">
          <app-paper-card class="w-52 [--depth:2600px] wide:w-[min(100%,20rem)]" [image]="product.image" [alt]="product.name">
            <span>{{ product.name }}</span>
          </app-paper-card>
        </div>
        <div>
          <h1 class="mb-[0.4rem]">{{ product.name }}</h1>
          <p>
            by <a [routerLink]="['/shops', product.shopId]">{{ product.shopName }}</a>,
            <span class="text-soft">in {{ product.categoryName }}</span>
          </p>
          <p *ngIf="product.reviews.length" class="rating">
            <app-stars [rating]="average"></app-stars> {{ average.toFixed(1) }}
            <span class="text-soft">from {{ product.reviews.length }} {{ product.reviews.length === 1 ? 'review' : 'reviews' }}</span>
          </p>
          <p class="mb-3 mt-5 font-display text-[1.75rem] font-bold leading-none">{{ product.price | currency }}</p>
          <p class="text">{{ product.description }}</p>
          <div class="mb-3 mt-6 flex flex-wrap gap-[0.6rem]">
            <a class="btn btn-main" [href]="product.image" [download]="product.name">
              <app-icon name="download"></app-icon> Download
            </a>
            <button class="btn group" [attr.aria-pressed]="session.hasWished(product.id)" (click)="session.toggleWish(product.id)">
              <app-icon name="heart"></app-icon> {{ session.hasWished(product.id) ? 'Saved' : 'Save' }}
            </button>
          </div>
          <p class="text-sm text-soft">There is no payment yet, so every download is free.</p>
        </div>
      </div>

      <section class="mt-12 grid max-w-[44rem] gap-4">
        <h2>Reviews</h2>
        <p *ngIf="!product.reviews.length" class="text-soft">Nobody has reviewed this card yet.</p>
        <ul>
          <li class="border-t border-line py-4" *ngFor="let review of product.reviews">
            <p class="rating"><app-stars [rating]="review.rating"></app-stars> <strong>{{ review.author }}</strong>
              <span class="text-sm text-soft">{{ review.writtenOn | date: 'd MMMM y' }}</span></p>
            <p class="text">{{ review.text }}</p>
          </li>
        </ul>

        <p *ngIf="!session.me">
          <a [routerLink]="['/login']" [queryParams]="{ next: '/products/' + product.id }">Log in</a> to write a review.
        </p>
        <form *ngIf="canReview" class="fields mt-4" (ngSubmit)="send()">
          <h3>Write a review</h3>
          <fieldset class="flex">
            <legend class="px-0.5 font-semibold">Your rating</legend>
            <label
              *ngFor="let value of [1, 2, 3, 4, 5]"
              class="star h-10 w-10 cursor-pointer focus-within:bg-ink hover:bg-ink"
              [ngClass]="value <= rating ? 'bg-star' : 'bg-line'"
            >
              <input class="absolute opacity-0" type="radio" name="rating" [value]="value" [(ngModel)]="rating" />
              <span class="sr-only">{{ value }} {{ value === 1 ? 'star' : 'stars' }}</span>
            </label>
          </fieldset>
          <label>Your review <textarea class="field" name="text" rows="3" maxlength="1000" required [(ngModel)]="text"></textarea></label>
          <button class="btn btn-main" [disabled]="sending || !text.trim()">Send</button>
        </form>
      </section>
    </main>
  `,
})
export class ProductPage implements OnInit {
  product?: Product;
  missing = false;
  sending = false;
  rating = 5;
  text = '';

  constructor(
    public session: Session,
    private api: Api,
    private notices: Notices,
    private route: ActivatedRoute,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get average(): number {
    const reviews = this.product?.reviews ?? [];
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }

  /** One review each, and never for your own product. The server checks it too. */
  get canReview(): boolean {
    const me = this.session.me;
    return !!me && me.shopId !== this.product?.shopId && !this.product?.reviews.some((r) => r.authorId === me.id);
  }

  send(): void {
    this.sending = true;
    this.api.review(this.product!.id, { text: this.text, rating: this.rating }).subscribe({
      next: () => {
        this.sending = false;
        this.notices.success('Thank you for your review.');
        this.load();
      },
      error: () => (this.sending = false),
    });
  }

  private load(): void {
    this.api.product(this.route.snapshot.params['id']).subscribe({
      next: (product) => {
        this.product = product;
        this.title.setTitle(`${product.name} - FancyFlair`);
      },
      error: () => (this.missing = true),
    });
  }
}
