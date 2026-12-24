import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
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
    CurrencyPipe, DatePipe, FormsModule, IconComponent, MissingPage, NgFor, NgIf, PaperCardComponent, RouterLink,
    StarsComponent,
  ],
  template: `
    <app-missing *ngIf="missing"></app-missing>
    <main *ngIf="product as product" class="wrap">
      <div class="product">
        <div class="table opens">
          <app-paper-card [image]="product.image" [alt]="product.name">
            <span>{{ product.name }}</span>
          </app-paper-card>
        </div>
        <div>
          <h1>{{ product.name }}</h1>
          <p>
            by <a [routerLink]="['/shops', product.shopId]">{{ product.shopName }}</a>,
            <span class="soft">in {{ product.categoryName }}</span>
          </p>
          <p *ngIf="product.reviews.length" class="rating">
            <app-stars [rating]="average"></app-stars> {{ average.toFixed(1) }}
            <span class="soft">from {{ product.reviews.length }} {{ product.reviews.length === 1 ? 'review' : 'reviews' }}</span>
          </p>
          <p class="price">{{ product.price | currency }}</p>
          <p class="text">{{ product.description }}</p>
          <div class="actions">
            <a class="button main" [href]="product.image" [download]="product.name">
              <app-icon name="download"></app-icon> Download
            </a>
            <button class="button" [attr.aria-pressed]="session.hasWished(product.id)" (click)="session.toggleWish(product.id)">
              <app-icon name="heart"></app-icon> {{ session.hasWished(product.id) ? 'Saved' : 'Save' }}
            </button>
          </div>
          <p class="small soft">There is no payment yet, so every download is free.</p>
        </div>
      </div>

      <section class="reviews">
        <h2>Reviews</h2>
        <p *ngIf="!product.reviews.length" class="soft">Nobody has reviewed this card yet.</p>
        <ul>
          <li *ngFor="let review of product.reviews">
            <p class="rating"><app-stars [rating]="review.rating"></app-stars> <strong>{{ review.author }}</strong>
              <span class="soft small">{{ review.writtenOn | date: 'd MMMM y' }}</span></p>
            <p class="text">{{ review.text }}</p>
          </li>
        </ul>

        <p *ngIf="!session.me">
          <a [routerLink]="['/login']" [queryParams]="{ next: '/products/' + product.id }">Log in</a> to write a review.
        </p>
        <form *ngIf="canReview" class="fields" (ngSubmit)="send()">
          <h3>Write a review</h3>
          <fieldset class="pick">
            <legend>Your rating</legend>
            <label *ngFor="let value of [1, 2, 3, 4, 5]" [class.on]="value <= rating">
              <input type="radio" name="rating" [value]="value" [(ngModel)]="rating" />
              <span class="hidden">{{ value }} {{ value === 1 ? 'star' : 'stars' }}</span>
            </label>
          </fieldset>
          <label>Your review <textarea name="text" rows="3" maxlength="1000" required [(ngModel)]="text"></textarea></label>
          <button class="button main" [disabled]="sending || !text.trim()">Send</button>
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
