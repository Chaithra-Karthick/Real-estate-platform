import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Listing, ListingDetail, PagedResult } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ListingService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/listings`;

  search(filters: {
    city?: string;
    maxPrice?: number;
    status?: string;
    amenityIds?: number[];
    sortBy?: string;
    pageNumber?: number;
    pageSize?: number;
  }) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(item => params = params.append('amenityIds', String(item)));
        } else {
          params = params.set(key, String(value));
        }
      }
    });
    return this.http.get<PagedResult<Listing>>(this.url, { params });
  }

  get(id: number) {
    return this.http.get<ListingDetail>(`${this.url}/${id}`);
  }

  create(request: {
    title: string;
    city: string;
    askingPrice: number;
    imageUrl?: string | null;
    status: 'Active' | 'Sold';
    amenityIds: number[];
  }) {
    return this.http.post<ListingDetail>(this.url, request);
  }

  update(id: number, request: {
    title: string;
    city: string;
    askingPrice: number;
    imageUrl?: string | null;
    status: 'Active' | 'Sold';
    rowVersion: string;
    amenityIds: number[];
  }) {
    return this.http.put<ListingDetail>(`${this.url}/${id}`, request);
  }

  delete(id: number, rowVersion: string) {
    return this.http.delete(`${this.url}/${id}`, {
      body: { rowVersion }
    });
  }
}
