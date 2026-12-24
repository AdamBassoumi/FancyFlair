import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, firstValueFrom, of } from 'rxjs';

import { Api } from './api.service';
import { Me } from './models';

/** The person who is logged in, or null for a visitor. The server keeps the real session. */
@Injectable({ providedIn: 'root' })
export class Session {
  me: Me | null = null;

  constructor(
    private api: Api,
    private router: Router,
  ) {}

  async refresh(): Promise<void> {
    this.me = await firstValueFrom(this.api.me().pipe(catchError(() => of(null))));
  }

  async login(email: string, password: string): Promise<void> {
    await firstValueFrom(this.api.login(email, password), { defaultValue: undefined });
    await this.refresh();
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.api.logout(), { defaultValue: undefined });
    await this.refresh();
    await this.router.navigateByUrl('/');
  }

  hasWished(productId: number): boolean {
    return !!this.me?.wishlist.includes(productId);
  }

  isFollowing(shopId: number): boolean {
    return !!this.me?.followedShops.some((shop) => shop.id === shopId);
  }

  async toggleWish(productId: number): Promise<void> {
    if (await this.isLoggedIn()) {
      await firstValueFrom(this.api.setWished(productId, !this.hasWished(productId)));
      await this.refresh();
    }
  }

  async toggleFollow(shopId: number): Promise<void> {
    if (await this.isLoggedIn()) {
      await firstValueFrom(this.api.setFollowed(shopId, !this.isFollowing(shopId)));
      await this.refresh();
    }
  }

  /** Sends visitors to the login page, which brings them back afterwards. */
  private async isLoggedIn(): Promise<boolean> {
    if (!this.me) {
      await this.router.navigate(['/login'], { queryParams: { next: this.router.url } });
    }
    return !!this.me;
  }
}
