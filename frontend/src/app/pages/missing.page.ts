import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-missing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="wrap">
      <p class="empty"><strong>There is nothing here</strong><a routerLink="/">Look at the cards</a></p>
    </main>
  `,
})
export class MissingPage {}
