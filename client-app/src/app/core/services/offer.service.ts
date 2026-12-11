import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Offer } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OfferService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/offers`;

  submit(listingId: number, buyerName: string, offerAmount: number, phoneNumber: string) {
    return this.http.post<Offer>(
      `${environment.apiUrl}/listings/${listingId}/offers`,
      { buyerName, offerAmount, phoneNumber }
    );
  }

  accept(id: number) {
    return this.http.post(`${this.url}/${id}/accept`, {});
  }

  reject(id: number) {
    return this.http.patch(`${this.url}/${id}/reject`, {});
  }
}
