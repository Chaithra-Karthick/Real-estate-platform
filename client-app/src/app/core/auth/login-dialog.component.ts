import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { AuthService, Role } from './auth.service';

export interface LoginDialogData {
  role: Role;
  returnUrl?: string;
}

@Component({
  selector: 'app-login-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule
  ],
  template: `
    <section class="login-dialog">
      <div class="dialog-heading">
        <span class="dialog-icon">{{ data.role === 'Buyer' ? 'B' : 'A' }}</span>
        <div>
          <span class="dialog-kicker">{{ data.role }} portal</span>
          <h2>Welcome back</h2>
        </div>
      </div>
      <p class="dialog-copy">Enter your User ID and password to continue.</p>

      <form [formGroup]="loginForm" (ngSubmit)="submit()">
        <mat-form-field appearance="outline">
          <mat-label>User ID</mat-label>
          <input matInput formControlName="userId" autocomplete="username">
          @if (loginForm.controls.userId.hasError('required')) {
            <mat-error>User ID is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password"
            autocomplete="current-password">
          @if (loginForm.controls.password.hasError('required')) {
            <mat-error>Password is required</mat-error>
          }
        </mat-form-field>

        @if (errorMessage) {
          <p class="login-error">{{ errorMessage }}</p>
        }

        <div class="dialog-actions">
          <button mat-button type="button" (click)="close()">Cancel</button>
          <button mat-flat-button class="login-submit" type="submit"
            [disabled]="loginForm.invalid || isSubmitting">
            {{ isSubmitting ? 'Signing in...' : 'Login' }}
          </button>
        </div>
      </form>
    </section>
  `,
  styles: [`
    .login-dialog { width: min(420px, calc(100vw - 48px)); padding: 30px; }
    .dialog-heading { display: flex; align-items: center; gap: 14px; }
    .dialog-icon {
      display: grid; width: 46px; height: 46px; place-items: center;
      color: white; background: #1d5e42; border-radius: 14px 14px 14px 4px;
      font-weight: 700;
    }
    .dialog-kicker {
      color: #1d5e42; font-size: 11px; font-weight: 700;
      letter-spacing: 1.5px; text-transform: uppercase;
    }
    h2 { margin: 2px 0 0; font-size: 28px; }
    .dialog-copy { margin: 20px 0 24px; color: #66736b; line-height: 1.6; }
    mat-form-field { width: 100%; }
    .dialog-actions {
      display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;
    }
    .login-submit {
      padding: 0 26px !important; color: white !important;
      background: #1d5e42 !important; border-radius: 999px !important;
    }
    .login-error {
      margin: -8px 0 16px; padding: 10px 12px; color: #9b2c2c;
      background: #fff1f1; border-radius: 8px; font-size: 13px;
    }
  `]
})
export class LoginDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialogRef = inject(MatDialogRef<LoginDialogComponent>);
  readonly data = inject<LoginDialogData>(MAT_DIALOG_DATA);

  readonly loginForm = this.fb.nonNullable.group({
    userId: ['', Validators.required],
    password: ['', Validators.required]
  });

  isSubmitting = false;
  errorMessage = '';

  submit(): void {
    if (this.loginForm.invalid || this.isSubmitting) return;

    const value = this.loginForm.getRawValue();
    this.isSubmitting = true;
    this.errorMessage = '';

    this.auth.login(value.userId.trim(), value.password, this.data.role).subscribe({
      next: () => {
        this.dialogRef.close();
        void this.router.navigateByUrl(
          this.data.returnUrl
            ?? (this.data.role === 'Buyer' ? '/buyer' : '/agent')
        );
      },
      error: () => {
        this.isSubmitting = false;
        this.errorMessage = 'Invalid User ID or password.';
      }
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
