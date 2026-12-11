import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '../../core/auth/auth.service';
import { LoginDialogComponent } from '../../core/auth/login-dialog.component';

@Component({
    selector: 'app-landing',
    imports: [MatCardModule, MatButtonModule, MatDialogModule],
    template: `
    <main class="landing-page">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">A smarter way to move</span>
          <h1>Find a place that feels <em>right.</em></h1>
          <p>Explore curated listings, compare amenities, and make confident offers from one beautifully simple workspace.</p>
          <div class="hero-actions">
            <button mat-flat-button class="primary-cta" (click)="exploreHomes()">Explore homes</button>
            <button mat-stroked-button class="secondary-cta" (click)="openLogin('Agent')">Agent portal</button>
          </div>
          <div class="trust-row">
            <span><strong>Verified</strong> listings</span>
            <span><strong>Simple</strong> offer flow</span>
            <span><strong>Secure</strong> access</span>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="property-card">
            <div class="property-image">
              <span class="property-tag">Featured</span>
              <img src="/assets/premium-apartment.webp"
                alt="Modern premium apartment towers">
              <div class="image-shade"></div>
            </div>
            <div class="property-details">
              <div>
                <span class="property-city">Prime city location</span>
                <strong>Premium apartment residence</strong>
              </div>
              <span class="property-price">Premium homes</span>
            </div>
          </div>
          <div class="floating-note">
            <span class="note-icon">✓</span>
            <div><strong>Offer ready</strong><small>Submit in just a few clicks</small></div>
          </div>
        </div>
      </section>

      <section class="role-section">
        <div class="section-heading">
          <span class="eyebrow">Built for both sides</span>
          <h2>Everything you need, exactly where you need it.</h2>
        </div>
        <div class="role-grid">
          <mat-card class="role-card">
            <div class="role-number">01</div>
            <mat-card-title>For buyers</mat-card-title>
            <mat-card-content>
              Search by city, budget, status, and amenities. Open a listing and submit your offer without the clutter.
            </mat-card-content>
            <button mat-button class="card-link" (click)="exploreHomes()">Start exploring →</button>
          </mat-card>
          <mat-card class="role-card agent-card">
            <div class="role-number">02</div>
            <mat-card-title>For agents</mat-card-title>
            <mat-card-content>
              Manage listings, review offers, and keep every transaction moving from one focused dashboard.
            </mat-card-content>
            <button mat-button class="card-link" (click)="openLogin('Agent')">Open agent portal →</button>
          </mat-card>
        </div>
      </section>
    </main>
  `
})
export class LandingComponent {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  exploreHomes(): void {
    void this.router.navigate(['/buyer']);
  }

  openLogin(role: Role): void {
    this.dialog.open(LoginDialogComponent, {
      data: { role },
      width: 'auto',
      autoFocus: true,
      restoreFocus: true
    });
  }
}
