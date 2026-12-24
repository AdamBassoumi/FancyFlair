import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { Session } from '../core/session.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IconComponent, NgIf, RouterLink, RouterLinkActive],
  template: `
    <header>
      <div class="wrap">
        <a routerLink="/" class="logo"><img src="assets/logo.png" alt="FancyFlair, home" /></a>
        <form role="search" (submit)="search($event, text.value)">
          <input #text type="search" aria-label="Search cards and shops" placeholder="Search cards and shops" />
          <button aria-label="Search"><app-icon name="search"></app-icon></button>
        </form>
        <nav aria-label="Main">
          <ng-container *ngIf="session.me as me; else visitor">
            <a routerLink="/saved" routerLinkActive="on">Saved</a>
            <a *ngIf="me.shopId" routerLink="/my-shop" routerLinkActive="on">My shop</a>
            <a *ngIf="!me.shopId" routerLink="/sell" routerLinkActive="on">Sell</a>
            <button (click)="session.logout()">Log out</button>
          </ng-container>
          <ng-template #visitor>
            <a routerLink="/sell">Sell</a>
            <a routerLink="/login" routerLinkActive="on">Log in</a>
          </ng-template>
        </nav>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  constructor(
    public session: Session,
    private router: Router,
  ) {}

  search(event: Event, text: string): void {
    event.preventDefault();
    this.router.navigate(['/'], { queryParams: { search: text.trim() || null } });
  }
}
