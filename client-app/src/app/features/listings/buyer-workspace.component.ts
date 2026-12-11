import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ListingService } from '../../core/services/listing.service';
import { Listing, PagedResult } from '../../core/models/models';
import { AuthService } from '../../core/auth/auth.service';
import { LoginDialogComponent } from '../../core/auth/login-dialog.component';

@Component({
    selector: 'app-buyer-workspace',
    imports: [
        CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
        MatInputModule, MatSelectModule, MatButtonModule, MatPaginatorModule,
        MatDialogModule, MatCheckboxModule
    ],
    template: `
    <main class="buyer-page">
      <section class="buyer-hero">
        <div class="hero-copy">
          <span class="eyebrow">Curated homes for modern living</span>
          <h1>Find a place you’ll <em>love.</em></h1>
          <p>Browse verified listings, compare what matters, and discover your next home with confidence.</p>
        </div>
        <div class="hero-stat">
          <span class="stat-icon">⌂</span>
          <div><strong>{{ result?.totalCount ?? 0 }} homes</strong><small>available to explore</small></div>
        </div>
      </section>

      <section class="search-panel" aria-label="Listing filters">
        <form [formGroup]="filters" (ngSubmit)="search()">
          <div class="search-heading">
            <div>
              <span class="section-kicker">Search listings</span>
              <h2>Where would you like to live?</h2>
            </div>
            <button mat-button type="button" class="clear-button" (click)="clearFilters()">Clear filters</button>
          </div>

          <div class="filter-grid">
            <mat-form-field appearance="outline">
              <mat-label>City</mat-label>
              <input matInput formControlName="city" placeholder="e.g. Bangalore">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Maximum price</mat-label>
              <input matInput type="number" formControlName="maxPrice" placeholder="Any budget">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="">Any status</mat-option>
                <mat-option value="Active">Active</mat-option>
                <mat-option value="Sold">Sold</mat-option>
              </mat-select>
            </mat-form-field>
            <div class="amenity-filter">
              <span>Amenities</span>
              <div>
                @for (amenity of amenityOptions; track amenity.id) {
                  <mat-checkbox
                    [checked]="isAmenitySelected(amenity.id)"
                    (change)="toggleAmenity(amenity.id, $event.checked)">
                    {{ amenity.name }}
                  </mat-checkbox>
                }
              </div>
            </div>
            <mat-form-field appearance="outline">
              <mat-label>Sort by</mat-label>
              <mat-select formControlName="sortBy">
                <mat-option value="Newest">Newest first</mat-option>
                <mat-option value="PriceAsc">Price: low to high</mat-option>
                <mat-option value="PriceDesc">Price: high to low</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-flat-button class="search-button" type="submit">
              <span>⌕</span> Search homes
            </button>
          </div>
        </form>
      </section>

      <section class="results-section">
        <div class="results-heading">
          <div>
            <span class="section-kicker">Homes for you</span>
            <h2>Explore available listings</h2>
          </div>
          <span class="result-count">{{ result?.totalCount ?? 0 }} results</span>
        </div>

        @if (isLoading) {
          <div class="loading-state">
            <span></span>
            <p>Finding the best homes for you...</p>
          </div>
        } @else {
          <div class="property-grid">
            @for (listing of result?.items ?? []; track listing.id) {
              <article class="property-card">
                <div class="property-visual" [class.sold]="listing.status === 'Sold'">
                  <img class="listing-image"
                    [src]="listing.imageUrl || '/assets/premium-apartment.webp'"
                    [alt]="listing.title"
                    (error)="onImageError($event)">
                  <div class="property-pattern"></div>
                  <span class="status-pill">{{ listing.status }}</span>
                  <span class="property-index">{{ listing.id.toString().padStart(2, '0') }}</span>
                  <div class="house-shape">
                    <span class="roof"></span>
                    <span class="house-body">
                      <i></i><i></i><i></i><i></i>
                    </span>
                  </div>
                </div>
                <div class="property-content">
                  <div class="property-location">{{ listing.city }} · {{ listing.amenities.length }} amenities</div>
                  <h3>{{ listing.title }}</h3>
                  <div class="property-footer">
                    <div>
                      <span>Asking price</span>
                      <strong>{{ listing.askingPrice | currency:'INR':'symbol':'1.0-0' }}</strong>
                    </div>
                    <button mat-flat-button class="details-button"
                      (click)="viewDetails(listing.id)">
                      View details →
                    </button>
                  </div>
                </div>
              </article>
            } @empty {
              <div class="empty-state">
                <span class="empty-icon">⌂</span>
                <h3>No homes match these filters</h3>
                <p>Try changing your city, budget, or selected amenities.</p>
                <button mat-flat-button (click)="clearFilters()">Reset search</button>
              </div>
            }
          </div>
        }

        <mat-paginator [length]="result?.totalCount ?? 0" [pageSize]="10"
          [pageIndex]="pageIndex" (page)="page($event)" />
      </section>
    </main>
  `,
    styles: [`
    .buyer-page {
      min-height: calc(100vh - 76px);
      padding-bottom: 96px;
      background:
        radial-gradient(circle at 80% 8%, rgba(217,240,109,.28), transparent 24%),
        #f5f6f2;
    }
    .buyer-hero {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 40px;
      max-width: 1240px;
      margin: auto;
      padding: 72px 32px 48px;
    }
    .hero-copy { max-width: 760px; }
    .eyebrow, .section-kicker {
      color: #1d5e42;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.8px;
      text-transform: uppercase;
    }
    .hero-copy h1 {
      margin: 14px 0 18px;
      font-family: Manrope, sans-serif;
      font-size: clamp(52px, 7vw, 86px);
      line-height: .98;
      letter-spacing: -4px;
    }
    .hero-copy h1 em { color: #1d5e42; font-style: normal; }
    .hero-copy p {
      max-width: 620px;
      margin: 0;
      color: #66736b;
      font-size: 18px;
      line-height: 1.65;
    }
    .hero-stat {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 200px;
      padding: 16px 18px;
      background: white;
      border: 1px solid #e1e6df;
      border-radius: 16px;
      box-shadow: 0 12px 40px rgba(23,33,27,.07);
    }
    .stat-icon {
      display: grid;
      width: 42px;
      height: 42px;
      place-items: center;
      color: #123e2d;
      background: #d9f06d;
      border-radius: 12px;
      font-size: 20px;
    }
    .hero-stat div { display: grid; }
    .hero-stat small { color: #66736b; }
    .search-panel {
      max-width: 1240px;
      margin: 0 auto 64px;
      padding: 28px 32px 32px;
      background: white;
      border: 1px solid #e1e6df;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(23,33,27,.08);
    }
    .search-heading {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 22px;
    }
    .search-heading h2 {
      margin: 6px 0 0;
      font-family: Manrope, sans-serif;
      font-size: 28px;
      letter-spacing: -1px;
    }
    .clear-button { color: #1d5e42 !important; font-weight: 700 !important; }
    .filter-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr)) auto;
      align-items: center;
      gap: 12px;
    }
    .amenity-filter {
      display: grid;
      gap: 8px;
      min-height: 56px;
      padding: 8px 12px;
      border: 1px solid #c9d1cb;
      border-radius: 14px;
    }
    .amenity-filter > span {
      color: #66736b;
      font-size: 11px;
      font-weight: 700;
    }
    .amenity-filter > div {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
    }
    mat-form-field { width: 100%; }
    .search-button {
      height: 56px !important;
      padding: 0 24px !important;
      color: white !important;
      background: #1d5e42 !important;
      border-radius: 14px !important;
      font-weight: 700 !important;
      white-space: nowrap;
    }
    .search-button span { margin-right: 6px; font-size: 20px; }
    .results-section {
      max-width: 1240px;
      margin: auto;
      padding: 0 32px;
    }
    .results-heading {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
    }
    .results-heading h2 {
      margin: 6px 0 0;
      font-family: Manrope, sans-serif;
      font-size: 34px;
      letter-spacing: -1.5px;
    }
    .result-count {
      padding: 7px 12px;
      color: #1d5e42;
      background: #e2ece6;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }
    .property-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 22px;
    }
    .property-card {
      overflow: hidden;
      background: white;
      border: 1px solid #e1e6df;
      border-radius: 22px;
      box-shadow: 0 12px 36px rgba(23,33,27,.06);
      transition: transform .2s ease, box-shadow .2s ease;
    }
    .property-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 22px 50px rgba(23,33,27,.12);
    }
    .property-visual {
      position: relative;
      height: 220px;
      overflow: hidden;
      background: linear-gradient(145deg, #c8dbd1, #789886);
    }
    .listing-image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .property-visual.sold { background: linear-gradient(145deg, #ddd8cc, #9b9488); }
    .property-pattern {
      position: absolute;
      inset: 0;
      opacity: .18;
      background-image:
        linear-gradient(30deg, #fff 12%, transparent 12.5%, transparent 87%, #fff 87.5%),
        linear-gradient(150deg, #fff 12%, transparent 12.5%, transparent 87%, #fff 87.5%);
      background-size: 36px 63px;
    }
    .status-pill {
      position: absolute;
      top: 16px;
      left: 16px;
      z-index: 2;
      padding: 7px 11px;
      color: #123e2d;
      background: #d9f06d;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .8px;
      text-transform: uppercase;
    }
    .property-visual.sold .status-pill { background: #fff1cc; }
    .property-index {
      position: absolute;
      top: 15px;
      right: 18px;
      color: rgba(255,255,255,.7);
      font-family: Manrope, sans-serif;
      font-size: 28px;
      font-weight: 700;
    }
    .house-shape {
      position: absolute;
      right: 34px;
      bottom: -8px;
      width: 190px;
      height: 150px;
    }
    .roof {
      position: absolute;
      top: 0;
      left: 13px;
      width: 164px;
      height: 80px;
      background: #dde5df;
      clip-path: polygon(50% 0, 100% 100%, 0 100%);
    }
    .house-body {
      position: absolute;
      right: 23px;
      bottom: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
      width: 144px;
      height: 108px;
      padding: 26px 22px 0;
      background: #d8ded9;
      box-shadow: -22px 16px 0 rgba(53,82,70,.28);
    }
    .house-body i {
      height: 34px;
      background: #4d6257;
      border: 4px solid #93a79c;
    }
    .property-content { padding: 22px; }
    .property-location {
      color: #1d5e42;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .7px;
      text-transform: uppercase;
    }
    .property-content h3 {
      margin: 9px 0 22px;
      font-family: Manrope, sans-serif;
      font-size: 21px;
      letter-spacing: -.5px;
    }
    .property-footer {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      padding-top: 18px;
      border-top: 1px solid #edf0ed;
    }
    .property-footer div { display: grid; gap: 4px; }
    .property-footer span { color: #66736b; font-size: 11px; }
    .property-footer strong { color: #123e2d; font-size: 18px; }
    .details-button {
      color: white !important;
      background: #1d5e42 !important;
      border-radius: 999px !important;
      font-size: 12px !important;
      font-weight: 700 !important;
    }
    .loading-state, .empty-state {
      padding: 72px 24px;
      text-align: center;
      background: white;
      border: 1px solid #e1e6df;
      border-radius: 22px;
    }
    .loading-state span {
      display: block;
      width: 38px;
      height: 38px;
      margin: auto;
      border: 4px solid #e4e8e2;
      border-top-color: #1d5e42;
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-icon {
      display: grid;
      width: 52px;
      height: 52px;
      margin: auto;
      place-items: center;
      color: white;
      background: #1d5e42;
      border-radius: 16px;
      font-size: 24px;
    }
    .empty-state h3 { margin: 18px 0 8px; }
    .empty-state p { margin: 0 0 18px; color: #66736b; }
    mat-paginator { margin-top: 28px; background: transparent; }
    @media (max-width: 1050px) {
      .filter-grid { grid-template-columns: repeat(2, 1fr); }
      .search-button { grid-column: span 2; }
      .property-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 700px) {
      .buyer-hero { align-items: flex-start; flex-direction: column; padding-top: 48px; }
      .hero-copy h1 { font-size: 52px; letter-spacing: -2.5px; }
      .hero-stat { width: calc(100% - 36px); }
      .search-panel { margin-inline: 16px; padding: 24px 20px; }
      .search-heading { align-items: flex-start; flex-direction: column; }
      .filter-grid { grid-template-columns: 1fr; }
      .search-button { grid-column: auto; }
      .results-section { padding: 0 16px; }
      .results-heading { align-items: flex-start; flex-direction: column; }
      .property-grid { grid-template-columns: 1fr; }
      .property-footer { align-items: flex-start; flex-direction: column; }
      .details-button { width: 100%; }
    }
  `]
})
export class BuyerWorkspaceComponent {
  private readonly fb = inject(FormBuilder);
  private readonly listingService = inject(ListingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly filters = this.fb.group({
    city: [''],
    maxPrice: [null as number | null],
    status: [''],
    amenityIds: this.fb.nonNullable.control<number[]>([]),
    sortBy: ['Newest']
  });
  result?: PagedResult<Listing>;
  pageIndex = 0;
  isLoading = false;
  readonly amenityOptions = [
    { id: 1, name: 'Pool' },
    { id: 2, name: 'Gym' },
    { id: 3, name: 'Parking' },
    { id: 4, name: 'EV Charger' },
    { id: 5, name: 'Balcony' }
  ];

  constructor() {
    this.search();
    this.filters.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged((previous, current) =>
        JSON.stringify(previous) === JSON.stringify(current)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.search());
  }

  search(): void {
    this.isLoading = true;
    const value = this.filters.getRawValue();
    this.listingService.search({
      city: value.city || undefined,
      maxPrice: value.maxPrice ?? undefined,
      status: value.status || undefined,
      amenityIds: value.amenityIds,
      sortBy: value.sortBy || undefined,
      pageNumber: this.pageIndex + 1,
      pageSize: 10
    }).subscribe({
      next: result => {
        this.result = result;
        this.isLoading = false;
      },
      error: () => {
        this.result = undefined;
        this.isLoading = false;
      }
    });
  }

  clearFilters(): void {
    this.filters.reset({
      city: '',
      maxPrice: null,
      status: '',
      amenityIds: [],
      sortBy: 'Newest'
    });
    this.pageIndex = 0;
    this.search();
  }

  isAmenitySelected(id: number): boolean {
    return this.filters.controls.amenityIds.value.includes(id);
  }

  toggleAmenity(id: number, checked: boolean): void {
    const selected = this.filters.controls.amenityIds.value;
    this.filters.controls.amenityIds.setValue(
      checked
        ? [...selected.filter(item => item !== id), id]
        : selected.filter(item => item !== id)
    );
  }

  viewDetails(listingId: number): void {
    const returnUrl = `/listings/${listingId}`;
    if (this.auth.isLoggedIn && this.auth.role === 'Buyer') {
      void this.router.navigateByUrl(returnUrl);
      return;
    }

    this.dialog.open(LoginDialogComponent, {
      data: { role: 'Buyer', returnUrl },
      width: 'auto',
      autoFocus: true,
      restoreFocus: true
    });
  }

  page(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.search();
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (!image.src.endsWith('/assets/premium-apartment.webp')) {
      image.src = '/assets/premium-apartment.webp';
    }
  }
}
