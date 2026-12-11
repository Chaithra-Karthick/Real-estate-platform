import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService, Role } from './core/auth/auth.service';
import { LoginDialogComponent } from './core/auth/login-dialog.component';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule, MatDialogModule],
    template: `
    <mat-toolbar class="app-toolbar">
      <a class="brand" routerLink="/">
        <span class="brand-mark">R</span>
        <span>RealEstate<span class="brand-accent">Pro</span></span>
      </a>
      <span class="toolbar-spacer"></span>
      @if (!auth.isLoggedIn) {
        <button mat-button class="nav-button" (click)="openLogin('Buyer')">Buyer login</button>
        <button mat-flat-button class="agent-button" (click)="openLogin('Agent')">Agent portal</button>
      } @else {
        <span class="role-pill">{{ auth.role }}</span>
        <button mat-button class="nav-button" (click)="auth.logout()">Logout</button>
      }
    </mat-toolbar>
    <router-outlet />
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  openLogin(role: Role): void {
    this.dialog.open(LoginDialogComponent, {
      data: { role },
      width: 'auto',
      autoFocus: true,
      restoreFocus: true
    });
  }
}
