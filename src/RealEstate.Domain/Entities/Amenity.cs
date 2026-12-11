namespace RealEstate.Domain.Entities;

public sealed class Amenity
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<Listing> Listings { get; set; } = new List<Listing>();
}
