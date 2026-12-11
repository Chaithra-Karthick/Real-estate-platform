using RealEstate.Application.DTOs;

namespace RealEstate.Application.Interfaces;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task BeginTransactionAsync(CancellationToken cancellationToken = default);
    Task CommitTransactionAsync(CancellationToken cancellationToken = default);
    Task RollbackTransactionAsync(CancellationToken cancellationToken = default);
}

public interface IListingService
{
    Task<ListingDetailDto> CreateAsync(CreateListingRequest request,
        CancellationToken cancellationToken = default);
    Task<ListingDetailDto> UpdateAsync(int id, UpdateListingRequest request,
        CancellationToken cancellationToken = default);
    Task DeleteAsync(int id, DeleteListingRequest request,
        CancellationToken cancellationToken = default);
    Task<ListingDetailDto> GetAsync(int id, CancellationToken cancellationToken = default);
    Task<PagedResult<ListingDto>> SearchAsync(ListingSearchRequest request,
        CancellationToken cancellationToken = default);
}

public interface IOfferService
{
    Task<OfferDto> SubmitAsync(int listingId, SubmitOfferRequest request,
        CancellationToken cancellationToken = default);
    Task AcceptAsync(int id, CancellationToken cancellationToken = default);
    Task RejectAsync(int id, CancellationToken cancellationToken = default);
}

public interface IAnalyticsService
{
    Task<IReadOnlyList<AnalyticsSummaryDto>> GetSummaryAsync(
        CancellationToken cancellationToken = default);
}

public interface IAuthService
{
    string CreateToken(string userName, string? password, string role);
}
