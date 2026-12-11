using RealEstate.Application.DTOs;
using RealEstate.Domain.Entities;

namespace RealEstate.Application.Services;

internal static class ListingMapper
{
    public static ListingDto ToDto(Listing listing) => new(
        listing.Id,
        listing.Title,
        listing.City,
        listing.AskingPrice,
        listing.Status.ToString(),
        listing.CreatedAt,
        Convert.ToBase64String(listing.RowVersion),
        listing.Amenities.Select(a => new AmenityDto(a.Id, a.Name)).OrderBy(a => a.Id).ToList(),
        listing.ImageUrl);

    public static ListingDetailDto ToDetailDto(Listing listing) => new(
        listing.Id,
        listing.Title,
        listing.City,
        listing.AskingPrice,
        listing.Status.ToString(),
        listing.CreatedAt,
        Convert.ToBase64String(listing.RowVersion),
        listing.Amenities.Select(a => new AmenityDto(a.Id, a.Name)).OrderBy(a => a.Id).ToList(),
        listing.Offers.Select(ToOfferDto).OrderByDescending(o => o.CreatedAt).ToList(),
        listing.ImageUrl);

    public static OfferDto ToOfferDto(Offer offer) => new(
        offer.Id,
        offer.ListingId,
        offer.BuyerName,
        offer.OfferAmount,
        offer.Status.ToString(),
        offer.CreatedAt,
        offer.PhoneNumber);
}
