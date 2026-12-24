import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { HeaderComponent } from './shared/header.component';
import { NoticesComponent } from './shared/notices.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, NoticesComponent, RouterOutlet],
  template: `
    <app-header></app-header>
    <router-outlet></router-outlet>
    <app-notices></app-notices>
  `,
})
export class AppComponent {}
