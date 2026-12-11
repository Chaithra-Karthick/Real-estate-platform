using Microsoft.EntityFrameworkCore;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Infrastructure.Persistence.Repositories;

public sealed class OfferRepository(RealEstateDbContext dbContext) : IOfferRepository
{
    public Task<Offer?> GetForAcceptanceAsync(int id,
        CancellationToken cancellationToken = default) =>
        dbContext.Offers
            .Include(x => x.Listing)
            .ThenInclude(x => x.Offers)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public Task<Offer?> GetByIdAsync(int id,
        CancellationToken cancellationToken = default) =>
        dbContext.Offers.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public Task<bool> HasPendingOfferAsync(int listingId, string buyerName,
        CancellationToken cancellationToken = default) =>
        dbContext.Offers.AnyAsync(
            x => x.ListingId == listingId &&
                 x.BuyerName == buyerName &&
                 x.Status == OfferStatus.Pending,
            cancellationToken);

    public void Add(Offer offer) => dbContext.Offers.Add(offer);
}
