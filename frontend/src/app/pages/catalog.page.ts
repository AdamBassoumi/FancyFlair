import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Api } from '../core/api.service';
import { CatalogFilter, filterCatalog } from '../core/catalog';
import { Category, ProductSummary } from '../core/models';
import { PaperCardComponent } from '../shared/paper-card.component';
import { ProductTileComponent } from '../shared/product-tile.component';

@Component({
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, PaperCardComponent, ProductTileComponent],
  template: `
    <section *ngIf="!filter.text" class="-mt-px overflow-x-clip bg-turquoise">
      <div class="wrap flex min-h-96 flex-col items-start justify-between gap-8 pb-10 pt-4 wide:flex-row wide:items-center">
        <div>
          <h1 class="max-w-[12ch] text-[length:clamp(2.4rem,6vw,4.25rem)] leading-none tracking-[-0.035em]">Print it this morning. Give it tonight.</h1>
          <p class="mt-[1.1rem] max-w-[34ch] text-lg">Cards and planners by independent designers. Download, print, fold, done.</p>
        </div>
        <div
          class="group/card flex self-center pb-2 pl-12 [--open:-20deg] wide:self-auto wide:pb-0 wide:pl-0 wide:pr-8 wide:pt-4"
          aria-hidden="true"
        >
          <app-paper-card
            *ngFor="let product of products?.slice(-3)"
            class="-ml-12 w-[8.5rem] first:[transform:rotate(-9deg)_translateY(12px)] last:[transform:rotate(9deg)_translateY(12px)] even:z-[1] wide:-ml-14 wide:w-52"
            [image]="product.image"
          ></app-paper-card>
        </div>
      </div>
    </section>

    <main class="wrap pb-16 pt-8">
      <h1 *ngIf="filter.text" class="mb-6">Results for “{{ filter.text }}”</h1>

      <div class="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-[0.4rem]" role="group" aria-label="Category">
          <button class="chip" [attr.aria-pressed]="!filter.categoryId" (click)="filter.categoryId = null; update()">All</button>
          <button
            *ngFor="let category of categories"
            class="chip"
            [attr.aria-pressed]="filter.categoryId === category.id"
            (click)="filter.categoryId = category.id; update()"
          >
            {{ category.name }}
          </button>
        </div>
        <label class="flex items-center gap-[0.6rem]">
          Sort by
          <select class="field mt-0 w-auto" [(ngModel)]="filter.sort" (ngModelChange)="update()">
            <option value="newest">Newest</option>
            <option value="cheapest">Lowest price</option>
            <option value="dearest">Highest price</option>
            <option value="best">Best rated</option>
          </select>
        </label>
      </div>

      <p *ngIf="failed" class="empty"><strong>The cards could not be loaded</strong>Try again in a moment.</p>
      <div *ngIf="!products && !failed" class="cards" aria-label="Loading">
        <div *ngFor="let _ of [1, 2, 3, 4]" class="aspect-[5/7] rounded-[3px] bg-turquoise-pale"></div>
      </div>
      <div class="cards">
        <app-product-tile *ngFor="let product of shown; trackBy: byId" [product]="product"></app-product-tile>
      </div>
      <p *ngIf="products && !shown.length" class="empty">
        <strong>No card matches</strong>
        <button class="btn" (click)="reset()">Show every card</button>
      </p>
    </main>
  `,
})
export class CatalogPage implements OnInit {
  products?: ProductSummary[];
  shown: ProductSummary[] = [];
  categories: Category[] = [];
  failed = false;
  filter: CatalogFilter = { text: '', categoryId: null, sort: 'newest' };

  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.api.categories().subscribe({ next: (categories) => (this.categories = categories), error: () => {} });
    this.api.products().subscribe({
      next: (products) => {
        this.products = products;
        this.update();
      },
      error: () => (this.failed = true),
    });
    this.route.queryParamMap.subscribe((params) => {
      this.filter.text = params.get('search') ?? '';
      this.update();
    });
  }

  update(): void {
    this.shown = filterCatalog(this.products ?? [], this.filter);
  }

  reset(): void {
    this.filter.categoryId = null;
    this.update();
    this.router.navigate(['/']);
  }

  byId(_: number, product: ProductSummary): number {
    return product.id;
  }
}
