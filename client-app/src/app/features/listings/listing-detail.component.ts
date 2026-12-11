import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ListingService } from '../../core/services/listing.service';
import { OfferService } from '../../core/services/offer.service';
import { ListingDetail } from '../../core/models/models';
import { AuthService } from '../../core/auth/auth.service';
import { LoginDialogComponent } from '../../core/auth/login-dialog.component';

@Component({
    selector: 'app-listing-detail',
    imports: [
        CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
        MatInputModule, MatButtonModule, MatDialogModule, RouterLink
    ],
    template: `
    @if (listing) {
      <main class="detail-page">
        <a routerLink="/buyer" class="back-link">← Back to all homes</a>

        <section class="detail-hero">
          <div class="image-panel">
            <img class="listing-hero-image"
              [src]="listing.imageUrl || '/assets/premium-apartment.webp'"
              [alt]="listing.title"
              (error)="onImageError($event)">
            <span class="status-pill">{{ listing.status }}</span>
            <span class="photo-count">Premium residence</span>
          </div>

          <div class="property-summary">
            <span class="eyebrow">Featured property</span>
            <h1>{{ listing.title }}</h1>
            <p class="location">⌖ {{ listing.city }}</p>
            <div class="price-block">
              <span>Asking price</span>
              <strong>{{ listing.askingPrice | currency:'INR':'symbol':'1.0-0' }}</strong>
            </div>
            <div class="amenities">
              @for (amenity of listing.amenities; track amenity.id) {
                <span>✓ {{ amenity.name }}</span>
              }
            </div>
          </div>
        </section>

        <section class="detail-grid">
          <div class="detail-content">
            <article class="content-card">
              <span class="section-kicker">Property overview</span>
              <h2>Designed for modern living</h2>
              <p>
                Discover a well-connected residence with thoughtfully selected amenities,
                comfortable spaces, and a location designed for everyday convenience.
              </p>
              <div class="feature-grid">
                <div><span>⌂</span><strong>Residence</strong><small>Premium apartment</small></div>
                <div><span>⌖</span><strong>Location</strong><small>{{ listing.city }}</small></div>
                <div class="amenity-feature">
                  <span>✓</span>
                  <strong>Amenities</strong>
                  <small>{{ amenityNames }}</small>
                </div>
                <div><span>●</span><strong>Status</strong><small>{{ listing.status }}</small></div>
              </div>
            </article>

            <article class="content-card offer-history">
              <div class="card-heading">
                <div>
                  <span class="section-kicker">Activity</span>
                  <h2>Offer history</h2>
                </div>
                <span class="offer-count">{{ listing.offers.length }} offers</span>
              </div>
              @for (offer of listing.offers; track offer.id) {
                <div class="history-row">
                  <span class="buyer-mark">{{ offer.buyerName.charAt(0) }}</span>
                  <div><strong>{{ offer.buyerName }}</strong><small>{{ offer.createdAt | date:'mediumDate' }}</small></div>
                  <strong>{{ offer.offerAmount | currency:'INR':'symbol':'1.0-0' }}</strong>
                  <span class="offer-status" [class.accepted]="offer.status === 'Accepted'"
                    [class.rejected]="offer.status === 'Rejected'">{{ offer.status }}</span>
                </div>
              } @empty {
                <p class="empty-copy">No offers have been submitted yet.</p>
              }
            </article>
          </div>

          @if (listing.status === 'Active') {
            <aside class="offer-panel">
              <span class="section-kicker">Make an offer</span>
              <h2>Interested in this home?</h2>
              <p>Submit your offer and the agent will review it.</p>
              <form [formGroup]="offerForm" (ngSubmit)="submit()">
                <mat-form-field appearance="outline">
                  <mat-label>Your name</mat-label>
                  <input matInput formControlName="buyerName" autocomplete="name">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Phone number</mat-label>
                  <input matInput type="tel" formControlName="phoneNumber"
                    autocomplete="tel" placeholder="+91 98765 43210">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Your offer amount</mat-label>
                  <input matInput type="number" formControlName="offerAmount">
                </mat-form-field>
                <button mat-flat-button class="offer-button" type="submit"
                  [disabled]="offerForm.invalid">
                  Submit offer
                </button>
              </form>
              <small class="secure-note">Secure Buyer login is required to submit.</small>
            </aside>
          }
        </section>
      </main>
    }
  `,
  styles: [`
    .detail-page {
      min-height: calc(100vh - 76px);
      padding: 42px clamp(20px, 5vw, 72px) 96px;
      background:
        radial-gradient(circle at 92% 8%, rgba(217,240,109,.24), transparent 20%),
        #f5f6f2;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 22px;
      color: #1d5e42;
      font-weight: 700;
      text-decoration: none;
    }
    .detail-hero {
      display: grid;
      grid-template-columns: minmax(0, 1.55fr) minmax(300px, .45fr);
      gap: 24px;
      max-width: 1240px;
      margin: auto;
    }
    .image-panel {
      position: relative;
      min-height: 500px;
      overflow: hidden;
      background: #dce6e1;
      border-radius: 28px;
      box-shadow: 0 24px 65px rgba(23,33,27,.14);
    }
    .listing-hero-image {
      width: 100%;
      height: 100%;
      min-height: 500px;
      object-fit: cover;
    }
    .status-pill, .photo-count {
      position: absolute;
      top: 22px;
      padding: 8px 13px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .status-pill {
      left: 22px;
      color: #123e2d;
      background: #d9f06d;
    }
    .photo-count {
      right: 22px;
      color: white;
      background: rgba(18,62,45,.78);
      backdrop-filter: blur(8px);
    }
    .property-summary {
      display: flex;
      flex-direction: column;
      padding: 34px;
      background: #123e2d;
      border-radius: 28px;
      color: white;
    }
    .eyebrow, .section-kicker {
      color: #d9f06d;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.8px;
      text-transform: uppercase;
    }
    .property-summary h1 {
      margin: 14px 0 8px;
      font-family: Manrope, sans-serif;
      font-size: clamp(32px, 4vw, 52px);
      line-height: 1.05;
      letter-spacing: -2px;
    }
    .location { color: #bed5c9; }
    .price-block {
      display: grid;
      gap: 5px;
      margin: auto 0 26px;
      padding: 22px 0;
      border-top: 1px solid rgba(255,255,255,.16);
      border-bottom: 1px solid rgba(255,255,255,.16);
    }
    .price-block span { color: #bed5c9; font-size: 12px; }
    .price-block strong { font-size: 30px; }
    .amenities { display: flex; flex-wrap: wrap; gap: 8px; }
    .amenities span {
      padding: 7px 10px;
      background: rgba(255,255,255,.10);
      border-radius: 999px;
      font-size: 12px;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(300px, .6fr);
      gap: 24px;
      max-width: 1240px;
      margin: 24px auto 0;
    }
    .detail-content { display: grid; gap: 24px; }
    .content-card, .offer-panel {
      padding: 32px;
      background: white;
      border: 1px solid #e1e6df;
      border-radius: 22px;
    }
    .content-card h2, .offer-panel h2 {
      margin: 8px 0 12px;
      font-family: Manrope, sans-serif;
      font-size: 28px;
      letter-spacing: -1px;
    }
    .content-card > p, .offer-panel > p { color: #66736b; line-height: 1.7; }
    .feature-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-top: 26px;
    }
    .feature-grid div {
      display: grid;
      gap: 5px;
      padding: 18px;
      background: #f5f6f2;
      border-radius: 14px;
    }
    .feature-grid span { color: #1d5e42; font-size: 19px; }
    .feature-grid small { color: #66736b; }
    .amenity-feature small {
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    .card-heading {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 18px;
    }
    .offer-count {
      padding: 6px 10px;
      color: #1d5e42;
      background: #e4ede8;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .history-row {
      display: grid;
      grid-template-columns: auto 1fr auto auto;
      align-items: center;
      gap: 12px;
      padding: 15px 0;
      border-top: 1px solid #edf0ed;
    }
    .buyer-mark {
      display: grid;
      width: 38px;
      height: 38px;
      place-items: center;
      color: white;
      background: #1d5e42;
      border-radius: 50%;
      font-weight: 700;
    }
    .history-row div { display: grid; }
    .history-row small { color: #66736b; }
    .offer-status {
      padding: 5px 9px;
      color: #694a16;
      background: #fff1cc;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
    }
    .offer-status.accepted { color: #1d5e42; background: #dcece4; }
    .offer-status.rejected { color: #9b2c2c; background: #fde5e5; }
    .offer-panel {
      position: sticky;
      top: 100px;
      height: fit-content;
      background: linear-gradient(145deg, #fff, #f0f7f3);
    }
    .offer-panel .section-kicker { color: #1d5e42; }
    form { display: grid; gap: 8px; margin-top: 22px; }
    mat-form-field { width: 100%; }
    .offer-button {
      height: 52px !important;
      color: white !important;
      background: #1d5e42 !important;
      border-radius: 999px !important;
      font-weight: 700 !important;
    }
    .secure-note {
      display: block;
      margin-top: 14px;
      color: #66736b;
      text-align: center;
    }
    .empty-copy { color: #66736b; }
    @media (max-width: 900px) {
      .detail-hero, .detail-grid { grid-template-columns: 1fr; }
      .property-summary { min-height: 360px; }
      .offer-panel { position: static; }
      .feature-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 560px) {
      .detail-page { padding: 28px 16px 72px; }
      .image-panel, .listing-hero-image { min-height: 340px; }
      .property-summary, .content-card, .offer-panel { padding: 24px; }
      .feature-grid { grid-template-columns: 1fr 1fr; }
      .history-row { grid-template-columns: auto 1fr auto; }
      .history-row > strong { grid-column: 2; }
      .offer-status { grid-column: 3; grid-row: 1; }
    }
  `]
})
export class ListingDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly listingService = inject(ListingService);
  private readonly offerService = inject(OfferService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  listing?: ListingDetail;
  readonly offerForm = this.fb.nonNullable.group({
    buyerName: ['', [Validators.required, Validators.maxLength(100)]],
    phoneNumber: ['', [
      Validators.required,
      Validators.maxLength(20),
      Validators.pattern(/^[0-9+\-\s()]{7,20}$/)
    ]],
    offerAmount: [0, [Validators.required, Validators.min(0.01)]]
  });

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.listingService.get(id).subscribe(result => this.listing = result);
  }

  get amenityNames(): string {
    return this.listing?.amenities.map(x => x.name).join(', ') ?? '';
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (!image.src.endsWith('/assets/premium-apartment.webp')) {
      image.src = '/assets/premium-apartment.webp';
    }
  }

  submit(): void {
    if (!this.listing || this.offerForm.invalid) return;
    if (!this.auth.isLoggedIn || this.auth.role !== 'Buyer') {
      this.dialog.open(LoginDialogComponent, {
        data: { role: 'Buyer' },
        width: 'auto',
        autoFocus: true,
        restoreFocus: true
      });
      return;
    }
    const value = this.offerForm.getRawValue();
    this.offerService.submit(
      this.listing.id,
      value.buyerName,
      value.offerAmount,
      value.phoneNumber
    )
      .subscribe({
        next: () => window.alert('Offer submitted'),
        error: error => window.alert(error.status === 409
          ? 'Conflict: a pending offer already exists'
          : 'Unable to submit offer')
      });
  }
}
