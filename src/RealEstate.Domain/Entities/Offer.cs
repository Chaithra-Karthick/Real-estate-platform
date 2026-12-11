using RealEstate.Domain.Enums;

namespace RealEstate.Domain.Entities;

public sealed class Offer
{
    public int Id { get; set; }
    public int ListingId { get; set; }
    public string BuyerName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public decimal OfferAmount { get; set; }
    public OfferStatus Status { get; set; } = OfferStatus.Pending;
    public DateTime CreatedAt { get; set; }
    public Listing Listing { get; set; } = null!;
}
