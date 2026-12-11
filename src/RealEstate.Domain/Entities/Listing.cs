using RealEstate.Domain.Enums;

namespace RealEstate.Domain.Entities;

public sealed class Listing
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public decimal AskingPrice { get; set; }
    public string? ImageUrl { get; set; }
    public ListingStatus Status { get; set; } = ListingStatus.Active;
    public DateTime CreatedAt { get; set; }
    public byte[] RowVersion { get; set; } = [];
    public ICollection<Amenity> Amenities { get; set; } = new List<Amenity>();
    public ICollection<Offer> Offers { get; set; } = new List<Offer>();
}
