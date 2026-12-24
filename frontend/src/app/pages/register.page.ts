import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Api } from '../core/api.service';
import { Session } from '../core/session.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="wrap max-w-md pb-16 pt-8">
      <h1 class="mb-6">Create an account</h1>
      <form #form="ngForm" class="fields my-6" (ngSubmit)="submit()">
        <label>Name <input class="field" name="name" autocomplete="name" maxlength="60" required [(ngModel)]="account.name" /></label>
        <label>
          E-mail <input class="field" type="email" name="email" autocomplete="username" email required [(ngModel)]="account.email" />
        </label>
        <label>
          Password
          <input
            class="field"
            type="password"
            name="password"
            autocomplete="new-password"
            minlength="8"
            maxlength="72"
            required
            [(ngModel)]="account.password"
          />
          <span class="text-sm font-normal text-soft">At least 8 characters</span>
        </label>
        <button class="btn btn-main" [disabled]="sending || form.invalid">Create my account</button>
      </form>
      <p>Already have one? <a routerLink="/login" queryParamsHandling="preserve">Log in</a></p>
    </main>
  `,
})
export class RegisterPage {
  account = { name: '', email: '', password: '' };
  sending = false;

  constructor(
    private api: Api,
    private session: Session,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  async submit(): Promise<void> {
    this.sending = true;
    try {
      await firstValueFrom(this.api.register(this.account));
      await this.session.login(this.account.email, this.account.password);
      await this.router.navigateByUrl(this.route.snapshot.queryParams['next'] ?? '/');
    } catch {
      // The interceptor has already said why.
    } finally {
      this.sending = false;
    }
  }
}
