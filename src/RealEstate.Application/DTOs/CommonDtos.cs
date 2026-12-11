namespace RealEstate.Application.DTOs;

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, int Page, int PageSize);

public sealed record AmenityDto(int Id, string Name);

public sealed record OfferDto(int Id, int ListingId, string BuyerName, decimal OfferAmount,
    string Status, DateTime CreatedAt, string PhoneNumber);

public sealed record ListingDto(int Id, string Title, string City, decimal AskingPrice,
    string Status, DateTime CreatedAt, string RowVersion, IReadOnlyList<AmenityDto> Amenities,
    string? ImageUrl);

public sealed record ListingDetailDto(int Id, string Title, string City, decimal AskingPrice,
    string Status, DateTime CreatedAt, string RowVersion, IReadOnlyList<AmenityDto> Amenities,
    IReadOnlyList<OfferDto> Offers, string? ImageUrl);

public sealed record AnalyticsSummaryDto(string City, int ActiveListings, int SoldListings,
    decimal? AverageOfferAmount);
