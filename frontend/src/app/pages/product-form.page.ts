import { NgFor, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Api } from '../core/api.service';
import { Category } from '../core/models';
import { Notices } from '../core/notices.service';
import { PaperCardComponent } from '../shared/paper-card.component';

const MAX_BYTES = 5 * 1024 * 1024;

/** Adds a product, or edits the one in the address. */
@Component({
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, PaperCardComponent, RouterLink],
  template: `
    <main class="wrap pb-16 pt-8">
      <h1 class="mb-6">{{ id ? 'Edit your card' : 'Add a card' }}</h1>
      <div class="grid grid-cols-1 items-start gap-7 wide:grid-cols-[1.1fr_1fr] wide:gap-12">
        <div class="group/card grid place-items-center rounded-lg bg-turquoise px-5 py-8 wide:min-h-[30rem] wide:p-10">
          <app-paper-card *ngIf="preview; else noPicture" class="w-52 [--depth:2600px] wide:w-[min(100%,20rem)]" [image]="preview" alt="Your picture"></app-paper-card>
          <ng-template #noPicture><p class="max-w-[24ch] text-center font-display text-xl font-semibold leading-[1.3]">Your card appears here as soon as you choose a picture.</p></ng-template>
        </div>
        <form #form="ngForm" class="fields" (ngSubmit)="submit()">
          <label>
            Picture
            <input class="field" type="file" accept="image/png,image/jpeg" (change)="choose($event)" />
            <span class="text-sm font-normal text-soft">PNG or JPEG, 5 MB at most. This is also the file people download.</span>
          </label>
          <p *ngIf="pictureError" class="font-semibold text-coral" role="alert">{{ pictureError }}</p>
          <label>Name <input class="field" name="name" maxlength="80" required [(ngModel)]="product.name" /></label>
          <label>
            Category
            <select class="field" name="category" required [(ngModel)]="product.categoryId">
              <option *ngFor="let category of categories" [ngValue]="category.id">{{ category.name }}</option>
            </select>
          </label>
          <label>
            Price ($)
            <input class="field" type="number" name="price" min="0.01" max="10000" step="0.01" required [(ngModel)]="product.price" />
          </label>
          <label>
            Description
            <textarea class="field" name="description" rows="4" maxlength="2000" required [(ngModel)]="product.description"></textarea>
          </label>
          <div class="mb-3 mt-6 flex flex-wrap gap-[0.6rem]">
            <button class="btn btn-main" [disabled]="sending || form.invalid || !preview">Save</button>
            <a class="btn" routerLink="/my-shop">Cancel</a>
          </div>
        </form>
      </div>
    </main>
  `,
})
export class ProductFormPage implements OnInit, OnDestroy {
  id: number | null = null;
  product: { name: string; description: string; price: number | null; categoryId: number | null } = {
    name: '',
    description: '',
    price: null,
    categoryId: null,
  };
  categories: Category[] = [];
  picture: File | null = null;
  pictureError = '';
  preview = '';
  sending = false;

  constructor(
    private api: Api,
    private notices: Notices,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.api.categories().subscribe((categories) => (this.categories = categories));
    this.id = Number(this.route.snapshot.params['id']) || null;
    if (this.id) {
      this.api.product(this.id).subscribe({
        next: ({ name, description, price, categoryId, image }) => {
          this.product = { name, description, price, categoryId };
          this.preview = image;
        },
        error: () => this.router.navigate(['/my-shop']),
      });
    }
  }

  ngOnDestroy(): void {
    URL.revokeObjectURL(this.preview);
  }

  choose(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    this.pictureError = '';
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      this.pictureError = 'Choose a PNG or JPEG file.';
    } else if (file.size > MAX_BYTES) {
      this.pictureError = 'This picture is larger than 5 MB.';
    } else {
      URL.revokeObjectURL(this.preview);
      this.picture = file;
      this.preview = URL.createObjectURL(file);
    }
  }

  submit(): void {
    const form = new FormData();
    Object.entries(this.product).forEach(([name, value]) => form.append(name, String(value)));
    if (this.picture) {
      form.append('image', this.picture);
    }
    this.sending = true;
    this.api.saveProduct(this.id, form).subscribe({
      next: () => {
        this.notices.success(`“${this.product.name}” is saved.`);
        this.router.navigate(['/my-shop']);
      },
      error: () => (this.sending = false),
    });
  }
}
