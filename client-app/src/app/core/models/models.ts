export interface Amenity {
  id: number;
  name: string;
}

export interface Listing {
  id: number;
  title: string;
  city: string;
  askingPrice: number;
  imageUrl?: string | null;
  status: 'Active' | 'Sold';
  createdAt: string;
  rowVersion: string;
  amenities: Amenity[];
}

export interface ListingDetail extends Listing {
  offers: Offer[];
}

export interface Offer {
  id: number;
  listingId: number;
  buyerName: string;
  phoneNumber: string;
  offerAmount: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface AnalyticsSummary {
  city: string;
  activeListings: number;
  soldListings: number;
  averageOfferAmount: number | null;
}
