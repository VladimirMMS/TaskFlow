import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="login-page">
      <form class="login-card" [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>
        <h1>TaskFlow</h1>
        <p>Sign in to continue with your tasks.</p>

        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" autocomplete="email" />

        <label for="password">Password</label>
        <input id="password" type="password" formControlName="password" autocomplete="current-password" />

        <button type="submit" [disabled]="loginForm.invalid || loading">{{ loading ? 'Signing in...' : 'Sign in' }}</button>
      </form>
    </section>
  `,
  styles: [
    `
      @use 'styles/variables' as *;
      @use 'styles/mixins' as *;

      .login-page {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: $space-4;
      }

      .login-card {
        @include card;

        width: min(100%, 420px);
        display: flex;
        flex-direction: column;
        gap: $space-3;
        padding: $space-6;
      }

      h1 {
        margin: 0;
      }

      p {
        margin: 0 0 $space-2;
        color: $color-muted;
      }

      label {
        font-weight: 600;
      }

      input,
      button {
        border-radius: $radius-sm;
        border: 1px solid $color-border;
        padding: $space-3;
      }

      button {
        border: 0;
        background: $color-primary;
        color: #fff;
        cursor: pointer;
        transition: transform 0.15s ease, opacity 0.15s ease;
      }

      button:hover:not(:disabled) {
        transform: translateY(-1px);
      }

      button:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }
    `
  ]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.loginForm.invalid || this.loading) {
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    this.loading = true;

    this.authService.login(email, password).subscribe(() => {
      this.loading = false;
      this.router.navigate(['/dashboard']);
    });
  }
}
