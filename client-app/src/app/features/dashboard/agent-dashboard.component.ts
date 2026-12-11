import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AnalyticsService } from '../../core/services/analytics.service';
import { ListingService } from '../../core/services/listing.service';
import { OfferService } from '../../core/services/offer.service';
import { AnalyticsSummary, ListingDetail } from '../../core/models/models';

@Component({
    selector: 'app-agent-dashboard',
    imports: [
        CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
        MatInputModule, MatSelectModule, MatButtonModule, MatTableModule,
        MatSnackBarModule
    ],
    template: `
    <main class="dashboard-shell">
      <aside class="dashboard-sidebar">
        <div class="sidebar-brand">
          <span class="sidebar-mark">R</span>
          <div><strong>RealEstate</strong><small>Agent studio</small></div>
        </div>
        <nav class="sidebar-nav" aria-label="Agent dashboard navigation">
          <button class="sidebar-link active" type="button">
            <span class="nav-icon">⌂</span> Overview
          </button>
          <button class="sidebar-link" type="button" (click)="focusForm()">
            <span class="nav-icon">＋</span> New listing
          </button>
          <button class="sidebar-link" type="button" (click)="scrollToListings()">
            <span class="nav-icon">▤</span> Listings
          </button>
          <button class="sidebar-link" type="button" (click)="scrollToListings()">
            <span class="nav-icon">↗</span> Offers
          </button>
        </nav>
        <div class="sidebar-profile">
          <span class="profile-avatar">A</span>
          <div><strong>Alex</strong><small>Agent account</small></div>
        </div>
      </aside>

      <div class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <span class="eyebrow">Agent workspace</span>
          <h1>Good to see you, Alex.</h1>
          <p>Manage listings and keep every offer moving from one place.</p>
        </div>
        <button mat-flat-button class="new-listing-button" (click)="focusForm()">
          + New listing
        </button>
      </header>

      <section class="summary-grid" aria-label="Portfolio summary">
        <article class="summary-card">
          <span class="summary-label">Total listings</span>
          <strong>{{ listings.length }}</strong>
          <small>Across {{ analytics.length }} cities</small>
        </article>
        <article class="summary-card">
          <span class="summary-label">Active listings</span>
          <strong>{{ activeListings }}</strong>
          <small>Currently available</small>
        </article>
        <article class="summary-card">
          <span class="summary-label">Pending offers</span>
          <strong>{{ pendingOffers }}</strong>
          <small>Waiting for review</small>
        </article>
        <article class="summary-card highlight">
          <span class="summary-label">Average offer</span>
          <strong>{{ averageOffer | currency:'INR':'symbol':'1.0-0' }}</strong>
          <small>Across all cities</small>
        </article>
      </section>

      <section class="workspace-grid">
        <mat-card class="listing-form-card" id="listing-form">
          <div class="card-heading">
            <div>
              <span class="section-kicker">{{ editingId ? 'Update property' : 'Add property' }}</span>
              <mat-card-title>{{ editingId ? 'Edit listing' : 'Create a listing' }}</mat-card-title>
            </div>
            @if (editingId) {
              <button mat-button type="button" (click)="cancelEdit()">Cancel edit</button>
            }
          </div>
          <mat-card-content>
            <form [formGroup]="listingForm" (ngSubmit)="save()">
              <mat-form-field appearance="outline">
                <mat-label>Listing title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. Lake View Apartment">
              </mat-form-field>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>City</mat-label>
                  <input matInput formControlName="city" placeholder="e.g. Bangalore">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Asking price</mat-label>
                  <input matInput type="number" formControlName="askingPrice">
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline">
                <mat-label>Apartment image URL</mat-label>
                <input matInput type="url" formControlName="imageUrl"
                  placeholder="https://example.com/apartment.jpg">
              </mat-form-field>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Status</mat-label>
                  <mat-select formControlName="status">
                    <mat-option value="Active">Active</mat-option>
                    <mat-option value="Sold">Sold</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Amenities</mat-label>
                  <mat-select formControlName="amenityIds" multiple>
                    <mat-option [value]="1">Pool</mat-option>
                    <mat-option [value]="2">Gym</mat-option>
                    <mat-option [value]="3">Parking</mat-option>
                    <mat-option [value]="4">EV Charger</mat-option>
                    <mat-option [value]="5">Balcony</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
              <button mat-flat-button class="save-button" [disabled]="listingForm.invalid" type="submit">
                {{ editingId ? 'Save changes' : 'Create listing' }}
              </button>
            </form>
          </mat-card-content>
        </mat-card>

        <mat-card class="city-card">
          <div class="card-heading">
            <div>
              <span class="section-kicker">Market overview</span>
              <mat-card-title>Activity by city</mat-card-title>
            </div>
          </div>
          <mat-card-content>
            @for (item of analytics; track item.city) {
              <div class="city-row">
                <div class="city-name">
                  <span class="city-dot"></span>
                  <strong>{{ item.city }}</strong>
                </div>
                <div class="city-stats">
                  <span><b>{{ item.activeListings }}</b> active</span>
                  <span><b>{{ item.soldListings }}</b> sold</span>
                </div>
              </div>
            } @empty {
              <p class="empty-copy">Analytics will appear when listings are available.</p>
            }
          </mat-card-content>
        </mat-card>
      </section>

      <section class="listings-section">
        <div class="section-title-row">
          <div>
            <span class="section-kicker">Portfolio</span>
            <h2>Listings and offers</h2>
          </div>
          <span class="listing-count">{{ listings.length }} listings</span>
        </div>

        @for (listing of listings; track listing.id) {
          <article class="listing-panel">
            <div class="listing-main">
              @if (listing.imageUrl) {
                <img class="listing-thumb" [src]="listing.imageUrl"
                  [alt]="listing.title">
              } @else {
              <div class="listing-avatar">{{ listing.title.charAt(0) }}</div>
              }
              <div class="listing-info">
                <div class="listing-title-row">
                  <h3>{{ listing.title }}</h3>
                  <span class="status-badge" [class.sold]="listing.status === 'Sold'">
                    {{ listing.status }}
                  </span>
                </div>
                <p>{{ listing.city }} · {{ listing.askingPrice | currency:'INR':'symbol':'1.0-0' }}</p>
                <div class="amenity-list">
                  @for (amenity of listing.amenities; track amenity.id) {
                    <span>{{ amenity.name }}</span>
                  }
                </div>
              </div>
              <div class="listing-actions">
                <button mat-button [disabled]="listing.status === 'Sold'"
                  (click)="edit(listing)">Edit</button>
                <button mat-button class="delete-button"
                  [disabled]="listing.status === 'Sold'"
                  (click)="remove(listing)">Delete</button>
              </div>
            </div>

            <div class="offers-area">
              <div class="offers-heading">
                <strong>Offers</strong>
                <span>{{ listing.offers.length }} received</span>
              </div>
              @for (offer of listing.offers; track offer.id) {
                <div class="offer-row">
                  <div class="buyer-avatar">{{ offer.buyerName.charAt(0) }}</div>
                  <div class="offer-person">
                    <strong>{{ offer.buyerName }}</strong>
                    <span>{{ offer.phoneNumber }} · {{ offer.createdAt | date:'mediumDate' }}</span>
                  </div>
                  <strong class="offer-price">{{ offer.offerAmount | currency:'INR':'symbol':'1.0-0' }}</strong>
                  <span class="offer-status" [class.accepted]="offer.status === 'Accepted'"
                    [class.rejected]="offer.status === 'Rejected'">{{ offer.status }}</span>
                  @if (offer.status === 'Pending') {
                    <div class="offer-actions">
                      <button mat-button class="accept-button" (click)="accept(offer.id)">Accept</button>
                      <button mat-button (click)="reject(offer.id)">Reject</button>
                    </div>
                  }
                </div>
              } @empty {
                <p class="empty-copy">No offers received yet.</p>
              }
            </div>
          </article>
        } @empty {
          <div class="empty-panel">
            <span>+</span>
            <h3>Your portfolio is ready</h3>
            <p>Create your first listing to start managing offers.</p>
            <button mat-flat-button (click)="focusForm()">Create listing</button>
          </div>
        }
      </section>
      </div>
    </main>
  `,
    styles: [`
    .dashboard-shell {
      display: grid;
      grid-template-columns: 248px minmax(0, 1fr);
      min-height: calc(100vh - 76px);
      background: #f4f6f3;
    }
    .dashboard-sidebar {
      position: sticky;
      top: 76px;
      display: flex;
      flex-direction: column;
      height: calc(100vh - 76px);
      padding: 30px 22px 24px;
      color: white;
      background:
        radial-gradient(circle at 20% 85%, rgba(217, 240, 109, .12), transparent 32%),
        #123e2d;
    }
    .sidebar-brand {
      display: flex; align-items: center; gap: 12px;
      padding: 2px 8px 28px;
    }
    .sidebar-mark {
      display: grid; width: 38px; height: 38px; place-items: center;
      color: #123e2d; background: #d9f06d; border-radius: 12px 12px 12px 4px;
      font-weight: 800;
    }
    .sidebar-brand div, .sidebar-profile div { display: grid; }
    .sidebar-brand strong { font-size: 15px; }
    .sidebar-brand small, .sidebar-profile small { color: #bed5c9; font-size: 11px; }
    .sidebar-nav { display: grid; gap: 8px; }
    .sidebar-link {
      display: flex; align-items: center; gap: 12px;
      width: 100%; padding: 12px 14px; color: #bed5c9;
      background: transparent; border: 0; border-radius: 12px;
      font: inherit; font-size: 13px; font-weight: 600; text-align: left;
      cursor: pointer;
    }
    .sidebar-link:hover, .sidebar-link.active {
      color: white; background: rgba(255,255,255,.11);
    }
    .sidebar-link.active { box-shadow: inset 3px 0 #d9f06d; }
    .nav-icon {
      display: grid; width: 22px; height: 22px; place-items: center;
      color: #d9f06d; font-size: 16px;
    }
    .sidebar-profile {
      display: flex; align-items: center; gap: 12px;
      margin-top: auto; padding: 18px 8px 0;
      border-top: 1px solid rgba(255,255,255,.12);
    }
    .profile-avatar {
      display: grid; width: 38px; height: 38px; place-items: center;
      color: #123e2d; background: #d9f06d; border-radius: 50%; font-weight: 800;
    }
    .dashboard-content {
      min-width: 0;
      padding: 52px clamp(24px, 4vw, 64px) 96px;
      background:
        radial-gradient(circle at 92% 3%, rgba(217, 240, 109, .26), transparent 22%),
        #f4f6f3;
    }
    .dashboard-header {
      display: flex; align-items: flex-end; justify-content: space-between;
      gap: 24px; max-width: 1240px; margin: 0 auto 36px;
    }
    .dashboard-header h1 {
      margin: 0; font-family: Manrope, sans-serif;
      font-size: clamp(38px, 5vw, 58px); letter-spacing: -2.5px;
    }
    .dashboard-header p { margin: 12px 0 0; color: #66736b; font-size: 17px; }
    .eyebrow, .section-kicker {
      color: #1d5e42; font-size: 11px; font-weight: 700;
      letter-spacing: 1.8px; text-transform: uppercase;
    }
    .new-listing-button, .save-button {
      padding: 0 24px !important; color: white !important;
      background: #1d5e42 !important; border-radius: 999px !important;
    }
    .summary-grid {
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 16px; max-width: 1240px; margin: 0 auto 24px;
    }
    .summary-card {
      display: grid; padding: 24px; background: white;
      border: 1px solid #e4e8e2; border-radius: 18px;
    }
    .summary-card.highlight { color: white; background: #123e2d; }
    .summary-label { color: #66736b; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .highlight .summary-label { color: #bed5c9; }
    .summary-card strong {
      margin: 12px 0 4px; font-family: Manrope, sans-serif;
      font-size: 34px; letter-spacing: -1px;
    }
    .summary-card small { color: #66736b; }
    .highlight small { color: #bed5c9; }
    .workspace-grid {
      display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(280px, .7fr);
      gap: 24px; max-width: 1240px; margin: 0 auto 48px;
    }
    .listing-form-card, .city-card {
      padding: 28px; background: white; border: 1px solid #e4e8e2;
      border-radius: 22px; box-shadow: none;
    }
    .card-heading {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 16px; margin-bottom: 24px;
    }
    mat-card-title { margin-top: 5px; font-size: 24px; font-weight: 700; }
    mat-card-content { padding: 0 !important; }
    form { display: grid; gap: 8px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    mat-form-field { width: 100%; }
    .save-button { justify-self: start; margin-top: 4px; }
    .city-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; padding: 18px 0; border-bottom: 1px solid #edf0ed;
    }
    .city-row:last-child { border-bottom: 0; }
    .city-name { display: flex; align-items: center; gap: 10px; }
    .city-dot { width: 10px; height: 10px; background: #d9f06d; border-radius: 50%; }
    .city-stats { display: grid; gap: 4px; color: #66736b; font-size: 12px; text-align: right; }
    .listings-section { max-width: 1240px; margin: auto; }
    .section-title-row {
      display: flex; align-items: flex-end; justify-content: space-between;
      margin-bottom: 18px;
    }
    .section-title-row h2 {
      margin: 5px 0 0; font-family: Manrope, sans-serif;
      font-size: 32px; letter-spacing: -1px;
    }
    .listing-count {
      padding: 7px 12px; color: #1d5e42; background: #e4ede8;
      border-radius: 999px; font-size: 12px; font-weight: 700;
    }
    .listing-panel {
      margin-bottom: 16px; overflow: hidden; background: white;
      border: 1px solid #e4e8e2; border-radius: 22px;
    }
    .listing-main {
      display: grid; grid-template-columns: auto 1fr auto;
      align-items: center; gap: 18px; padding: 24px 26px;
    }
    .listing-avatar, .buyer-avatar {
      display: grid; place-items: center; color: white;
      background: #1d5e42; border-radius: 14px; font-weight: 700;
    }
    .listing-thumb {
      width: 54px;
      height: 54px;
      object-fit: cover;
      border-radius: 14px;
    }
    .listing-avatar { width: 54px; height: 54px; font-size: 22px; }
    .listing-info { min-width: 0; }
    .listing-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
    .listing-title-row h3 { margin: 0; font-size: 19px; }
    .listing-info p { margin: 6px 0 10px; color: #66736b; }
    .status-badge, .offer-status {
      padding: 5px 9px; color: #1d5e42; background: #e4ede8;
      border-radius: 999px; font-size: 11px; font-weight: 700;
    }
    .status-badge.sold { color: #694a16; background: #fff1cc; }
    .amenity-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .amenity-list span {
      padding: 4px 8px; color: #66736b; background: #f4f5f3;
      border-radius: 6px; font-size: 11px;
    }
    .listing-actions { display: flex; gap: 4px; }
    .delete-button { color: #a33 !important; }
    .offers-area { padding: 20px 26px 24px; background: #fafbf9; border-top: 1px solid #edf0ed; }
    .offers-heading { display: flex; justify-content: space-between; margin-bottom: 10px; }
    .offers-heading span { color: #66736b; font-size: 12px; }
    .offer-row {
      display: grid; grid-template-columns: auto 1fr auto auto auto;
      align-items: center; gap: 12px; padding: 14px 0;
      border-top: 1px solid #edf0ed;
    }
    .buyer-avatar { width: 34px; height: 34px; background: #8da798; border-radius: 50%; }
    .offer-person { display: grid; }
    .offer-person span { color: #66736b; font-size: 11px; }
    .offer-price { font-size: 14px; }
    .offer-status { color: #694a16; background: #fff1cc; }
    .offer-status.accepted { color: #1d5e42; background: #dcece4; }
    .offer-status.rejected { color: #9b2c2c; background: #fde5e5; }
    .offer-actions { display: flex; }
    .accept-button { color: #1d5e42 !important; }
    .empty-copy { color: #66736b; }
    .empty-panel {
      padding: 64px 24px; text-align: center; background: white;
      border: 1px dashed #cbd4cd; border-radius: 22px;
    }
    .empty-panel > span {
      display: grid; width: 46px; height: 46px; margin: auto;
      place-items: center; color: white; background: #1d5e42; border-radius: 50%;
      font-size: 24px;
    }
    .empty-panel h3 { margin: 16px 0 6px; }
    .empty-panel p { margin: 0 0 20px; color: #66736b; }
    @media (max-width: 900px) {
      .dashboard-shell { grid-template-columns: 1fr; }
      .dashboard-sidebar {
        position: static; display: block; height: auto;
        padding: 14px 20px;
      }
      .sidebar-brand, .sidebar-profile { display: none; }
      .sidebar-nav { display: flex; overflow-x: auto; }
      .sidebar-link { width: auto; white-space: nowrap; }
      .summary-grid { grid-template-columns: repeat(2, 1fr); }
      .workspace-grid { grid-template-columns: 1fr; }
      .dashboard-content { padding-top: 38px; }
    }
    @media (max-width: 620px) {
      .dashboard-content { padding: 32px 16px 72px; }
      .dashboard-header { align-items: flex-start; flex-direction: column; }
      .summary-grid { grid-template-columns: 1fr 1fr; }
      .summary-card { padding: 18px; }
      .summary-card strong { font-size: 28px; }
      .listing-form-card, .city-card { padding: 20px; }
      .form-row { grid-template-columns: 1fr; gap: 0; }
      .listing-main { grid-template-columns: auto 1fr; padding: 20px; }
      .listing-actions { grid-column: 1 / -1; justify-content: flex-end; }
      .offers-area { padding: 18px 20px; }
      .offer-row { grid-template-columns: auto 1fr auto; }
      .offer-price { grid-column: 2; }
      .offer-status { grid-column: 3; grid-row: 1; }
      .offer-actions { grid-column: 2 / -1; justify-content: flex-end; }
    }
  `]
})
export class AgentDashboardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly listingService = inject(ListingService);
  private readonly offerService = inject(OfferService);
  private readonly snack = inject(MatSnackBar);
  analytics: AnalyticsSummary[] = [];
  listings: ListingDetail[] = [];
  editingId?: number;
  editingRowVersion?: string;
  readonly listingForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
    askingPrice: [0, [Validators.required, Validators.min(0.01)]],
    imageUrl: ['', Validators.maxLength(2048)],
    status: 'Active' as 'Active' | 'Sold',
    amenityIds: this.fb.nonNullable.control<number[]>([])
  });

  constructor() {
    this.reload();
  }

  get activeListings(): number {
    return this.listings.filter(x => x.status === 'Active').length;
  }

  get pendingOffers(): number {
    return this.listings.reduce(
      (total, listing) => total + listing.offers.filter(x => x.status === 'Pending').length,
      0
    );
  }

  get averageOffer(): number {
    const values = this.analytics
      .map(x => x.averageOfferAmount)
      .filter((value): value is number => value !== null);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  }

  reload(): void {
    this.analyticsService.summary().subscribe(x => this.analytics = x);
    this.listingService.search({ pageNumber: 1, pageSize: 100 }).subscribe(result => {
      this.listings = [];
      result.items.forEach(item =>
        this.listingService.get(item.id).subscribe(detail => this.listings.push(detail)));
    });
  }

  save(): void {
    if (this.listingForm.invalid) return;
    const value = this.listingForm.getRawValue();
    const request = {
      title: value.title,
      city: value.city,
      askingPrice: value.askingPrice,
      imageUrl: value.imageUrl.trim() || null,
      status: value.status,
      amenityIds: value.amenityIds
    };

    const operation = this.editingId
      ? this.listingService.update(this.editingId, {
          ...request,
          rowVersion: this.editingRowVersion ?? ''
        })
      : this.listingService.create(request);

    operation.subscribe({
      next: () => {
        this.editingId = undefined;
        this.editingRowVersion = undefined;
        this.listingForm.reset({ status: 'Active', amenityIds: [] });
        this.reload();
      },
      error: error => this.handleConflict(error)
    });
  }

  edit(listing: ListingDetail): void {
    this.editingId = listing.id;
    this.editingRowVersion = listing.rowVersion;
    this.listingForm.patchValue({
      title: listing.title,
      city: listing.city,
      askingPrice: listing.askingPrice,
      imageUrl: listing.imageUrl ?? '',
      status: listing.status,
      amenityIds: listing.amenities.map(x => x.id)
    });
    this.focusForm();
  }

  cancelEdit(): void {
    this.editingId = undefined;
    this.editingRowVersion = undefined;
    this.listingForm.reset({ status: 'Active', amenityIds: [] });
  }

  focusForm(): void {
    document.getElementById('listing-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  scrollToListings(): void {
    document.querySelector('.listings-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  remove(listing: ListingDetail): void {
    this.listingService.delete(listing.id, listing.rowVersion).subscribe({
      next: () => this.reload(),
      error: error => this.handleConflict(error)
    });
  }

  accept(id: number): void {
    this.offerService.accept(id).subscribe({
      next: () => this.reload(),
      error: error => this.handleConflict(error)
    });
  }

  reject(id: number): void {
    this.offerService.reject(id).subscribe({
      next: () => this.reload(),
      error: error => this.handleConflict(error)
    });
  }

  private handleConflict(error: { status?: number }): void {
    this.snack.open(
      error.status === 409
        ? 'Concurrency conflict detected. Refresh and retry.'
        : 'The operation failed.',
      'Close',
      { duration: 5000 }
    );
  }
}
