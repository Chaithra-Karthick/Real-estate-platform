using RealEstate.Domain.Enums;

namespace RealEstate.Application.DTOs;

public sealed record CreateListingRequest(string Title, string City, decimal AskingPrice,
    ListingStatus Status, IReadOnlyList<int> AmenityIds, string? ImageUrl = null);

public sealed record UpdateListingRequest(string Title, string City, decimal AskingPrice,
    ListingStatus Status, string RowVersion, IReadOnlyList<int> AmenityIds,
    string? ImageUrl = null);

public sealed record DeleteListingRequest(string RowVersion);

public sealed record ListingSearchRequest(string? City, decimal? MaxPrice, ListingStatus? Status,
    IReadOnlyList<int>? AmenityIds, string SortBy = "Newest", int PageNumber = 1, int PageSize = 10);
