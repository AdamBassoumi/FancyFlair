import { HttpErrorResponse } from '@angular/common/http';
import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { messageOf } from '../core/error.interceptor';
import { Session } from '../core/session.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <main class="wrap narrow">
      <h1>Log in</h1>
      <form class="fields" (ngSubmit)="submit()">
        <p *ngIf="error" class="problem" role="alert">{{ error }}</p>
        <label>E-mail <input type="email" name="email" autocomplete="username" required [(ngModel)]="email" /></label>
        <label>
          Password
          <input type="password" name="password" autocomplete="current-password" required [(ngModel)]="password" />
        </label>
        <button class="button main" [disabled]="sending || !email || !password">Log in</button>
      </form>
      <p>New here? <a routerLink="/register" queryParamsHandling="preserve">Create an account</a></p>
    </main>
  `,
})
export class LoginPage {
  email = '';
  password = '';
  error = '';
  sending = false;

  constructor(
    private session: Session,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  async submit(): Promise<void> {
    this.sending = true;
    this.error = '';
    try {
      await this.session.login(this.email, this.password);
      await this.router.navigateByUrl(this.route.snapshot.queryParams['next'] ?? '/');
    } catch (error) {
      const response = error as HttpErrorResponse;
      this.error = response.status === 401 ? 'Wrong e-mail or password.' : messageOf(response);
    } finally {
      this.sending = false;
    }
  }
}
