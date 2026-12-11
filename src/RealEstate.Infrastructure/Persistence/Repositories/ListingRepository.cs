using Microsoft.EntityFrameworkCore;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Infrastructure.Persistence.Repositories;

public sealed class ListingRepository(RealEstateDbContext dbContext) : IListingRepository
{
    public Task<Listing?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        dbContext.Listings
            .Include(x => x.Amenities)
            .Include(x => x.Offers)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public async Task<(IReadOnlyList<Listing> Items, int TotalCount)> SearchAsync(
        string? city, decimal? maxPrice, ListingStatus? status,
        IReadOnlyList<int>? amenityIds, string sortBy, int pageNumber, int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = dbContext.Listings
            .AsNoTracking()
            .Include(x => x.Amenities)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(city))
        {
            var cityPattern = $"%{city.Trim()}%";
            query = query.Where(x => EF.Functions.Like(x.City, cityPattern));
        }
        if (maxPrice.HasValue)
        {
            query = query.Where(x => x.AskingPrice <= maxPrice.Value);
        }
        if (status.HasValue)
        {
            query = query.Where(x => x.Status == status.Value);
        }

        var ids = amenityIds?.Distinct().ToArray() ?? [];
        if (ids.Length > 0)
        {
            query = query.Where(x => ids.All(id => x.Amenities.Any(a => a.Id == id)));
        }

        query = sortBy switch
        {
            "PriceAsc" => query.OrderBy(x => x.AskingPrice),
            "PriceDesc" => query.OrderByDescending(x => x.AskingPrice),
            _ => query.OrderByDescending(x => x.CreatedAt)
        };

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<IReadOnlyList<Amenity>> GetAmenitiesAsync(IReadOnlyList<int> ids,
        CancellationToken cancellationToken = default)
    {
        var distinctIds = ids.Distinct().ToArray();
        return await dbContext.Amenities
            .Where(x => distinctIds.Contains(x.Id))
            .ToListAsync(cancellationToken);
    }

    public void Add(Listing listing) => dbContext.Listings.Add(listing);

    public void Remove(Listing listing) => dbContext.Listings.Remove(listing);
}
