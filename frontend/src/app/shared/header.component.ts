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
    <header class="bg-turquoise">
      <div
        class="wrap flex min-h-[4.5rem] flex-wrap items-center gap-x-1 gap-y-2 pb-[0.9rem] pt-[0.6rem] wide:flex-nowrap wide:gap-x-6 wide:py-0"
      >
        <a routerLink="/"><img class="w-[6.5rem] wide:w-36" src="assets/logo.png" alt="FancyFlair, home" /></a>
        <form
          role="search"
          class="order-3 flex flex-[1_1_100%] rounded-md border-1.5 border-ink bg-white focus-within:outline focus-within:outline-[3px] focus-within:outline-ink wide:order-none wide:max-w-md wide:flex-1"
          (submit)="search($event, text.value)"
        >
          <input
            #text
            type="search"
            class="min-w-0 flex-1 bg-transparent px-[0.8rem] py-[0.55rem] outline-none"
            aria-label="Search cards and shops"
            placeholder="Search cards and shops"
          />
          <button class="grid w-11 place-items-center" aria-label="Search"><app-icon class="pointer-events-none" name="search"></app-icon></button>
        </form>
        <nav aria-label="Main" class="ml-auto flex">
          <ng-container *ngIf="session.me as me; else visitor">
            <a routerLink="/saved" class="nav-link" routerLinkActive="on">Saved</a>
            <a *ngIf="me.shopId" routerLink="/my-shop" class="nav-link" routerLinkActive="on">My shop</a>
            <a *ngIf="!me.shopId" routerLink="/sell" class="nav-link" routerLinkActive="on">Sell</a>
            <button class="nav-link" (click)="session.logout()">Log out</button>
          </ng-container>
          <ng-template #visitor>
            <a routerLink="/sell" class="nav-link">Sell</a>
            <a routerLink="/login" class="nav-link" routerLinkActive="on">Log in</a>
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
