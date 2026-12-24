import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Api } from '../core/api.service';
import { Notices } from '../core/notices.service';
import { Session } from '../core/session.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="wrap narrow">
      <h1>Open your shop</h1>
      <p>Two lines now, your first card right after.</p>
      <form class="fields" (ngSubmit)="submit()">
        <label>Shop name <input name="name" maxlength="60" required [(ngModel)]="shop.name" /></label>
        <label>
          What do you make?
          <textarea name="description" rows="4" maxlength="1000" required [(ngModel)]="shop.description"></textarea>
        </label>
        <button class="button main" [disabled]="sending || !shop.name.trim() || !shop.description.trim()">
          Open my shop
        </button>
      </form>
    </main>
  `,
})
export class OpenShopPage {
  shop = { name: '', description: '' };
  sending = false;

  constructor(
    private api: Api,
    private notices: Notices,
    private router: Router,
    private session: Session,
  ) {}

  submit(): void {
    this.sending = true;
    this.api.openShop(this.shop).subscribe({
      next: async () => {
        await this.session.refresh();
        this.notices.success('Your shop is open. Add your first card.');
        this.router.navigate(['/my-shop/new']);
      },
      error: () => (this.sending = false),
    });
  }
}
