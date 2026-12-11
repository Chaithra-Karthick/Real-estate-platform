using Microsoft.EntityFrameworkCore;
using RealEstate.Application.DTOs;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Enums;

namespace RealEstate.Infrastructure.Persistence.Repositories;

public sealed class AnalyticsRepository(RealEstateDbContext dbContext) : IAnalyticsRepository
{
    public async Task<IReadOnlyList<AnalyticsSummaryDto>> GetSummaryAsync(
        CancellationToken cancellationToken = default)
    {
        if (dbContext.Database.ProviderName == "Microsoft.EntityFrameworkCore.Sqlite")
        {
            var sqliteRows = await dbContext.Listings
                .GroupBy(x => x.City)
                .Select(group => new
                {
                    City = group.Key,
                    ActiveListings = group.Count(x => x.Status == ListingStatus.Active),
                    SoldListings = group.Count(x => x.Status == ListingStatus.Sold),
                    AverageOfferAmount = group.SelectMany(x => x.Offers)
                        .Average(x => (double?)x.OfferAmount)
                })
                .OrderBy(x => x.City)
                .ToListAsync(cancellationToken);

            return sqliteRows.Select(x => new AnalyticsSummaryDto(
                x.City,
                x.ActiveListings,
                x.SoldListings,
                x.AverageOfferAmount.HasValue
                    ? (decimal)x.AverageOfferAmount.Value
                    : null)).ToList();
        }

        return await dbContext.Listings
            .GroupBy(x => x.City)
            .Select(group => new AnalyticsSummaryDto(
                group.Key,
                group.Count(x => x.Status == ListingStatus.Active),
                group.Count(x => x.Status == ListingStatus.Sold),
                group.SelectMany(x => x.Offers)
                    .Average(x => (decimal?)x.OfferAmount)))
            .OrderBy(x => x.City)
            .ToListAsync(cancellationToken);
    }
}
