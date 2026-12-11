using RealEstate.Application.DTOs;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Application.Interfaces;

public interface IListingRepository
{
    Task<Listing?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Listing> Items, int TotalCount)> SearchAsync(
        string? city, decimal? maxPrice, ListingStatus? status,
        IReadOnlyList<int>? amenityIds, string sortBy, int pageNumber, int pageSize,
        CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Amenity>> GetAmenitiesAsync(IReadOnlyList<int> ids,
        CancellationToken cancellationToken = default);
    void Add(Listing listing);
    void Remove(Listing listing);
}

public interface IOfferRepository
{
    Task<Offer?> GetForAcceptanceAsync(int id, CancellationToken cancellationToken = default);
    Task<Offer?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> HasPendingOfferAsync(int listingId, string buyerName,
        CancellationToken cancellationToken = default);
    void Add(Offer offer);
}

public interface IAnalyticsRepository
{
    Task<IReadOnlyList<AnalyticsSummaryDto>> GetSummaryAsync(
        CancellationToken cancellationToken = default);
}
