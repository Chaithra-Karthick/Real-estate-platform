using Microsoft.EntityFrameworkCore;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Infrastructure.Persistence;

internal static class SeedData
{
    private static readonly DateTime SeedDate = new(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    public static void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Amenity>().HasData(
            new Amenity { Id = 1, Name = "Pool" },
            new Amenity { Id = 2, Name = "Gym" },
            new Amenity { Id = 3, Name = "Parking" },
            new Amenity { Id = 4, Name = "EV Charger" },
            new Amenity { Id = 5, Name = "Balcony" });

        modelBuilder.Entity<Listing>().HasData(
            Listing(1, "Lake View Apartment", "Bangalore", 9500000m, ListingStatus.Active, 1),
            Listing(2, "Tech Park Residency", "Bangalore", 8200000m, ListingStatus.Active, 2),
            Listing(3, "Garden Villas", "Bangalore", 12500000m, ListingStatus.Sold, 3),
            Listing(4, "Central Heights", "Bangalore", 7100000m, ListingStatus.Active, 4),
            Listing(5, "Greenwood Homes", "Bangalore", 10800000m, ListingStatus.Active, 5),
            Listing(6, "Marina Bay Flat", "Chennai", 8900000m, ListingStatus.Active, 6),
            Listing(7, "Anna Nagar Villa", "Chennai", 13200000m, ListingStatus.Sold, 7),
            Listing(8, "OMR Smart Home", "Chennai", 7800000m, ListingStatus.Active, 8),
            Listing(9, "T Nagar Apartment", "Chennai", 6800000m, ListingStatus.Active, 9),
            Listing(10, "Besant Nagar Residence", "Chennai", 11700000m, ListingStatus.Active, 10),
            Listing(11, "Hitech City Tower", "Hyderabad", 9100000m, ListingStatus.Active, 11),
            Listing(12, "Banjara Hills Villa", "Hyderabad", 15400000m, ListingStatus.Sold, 12),
            Listing(13, "Gachibowli Residence", "Hyderabad", 8450000m, ListingStatus.Active, 13),
            Listing(14, "Kompally Homes", "Hyderabad", 10200000m, ListingStatus.Active, 14),
            Listing(15, "Financial District Flat", "Hyderabad", 7600000m, ListingStatus.Active, 15));

        modelBuilder.Entity<ListingAmenity>().HasData(
            Join(1, 1), Join(1, 2), Join(1, 3),
            Join(2, 1), Join(2, 4),
            Join(3, 2), Join(3, 3), Join(3, 5),
            Join(4, 1), Join(4, 2),
            Join(5, 3), Join(5, 5),
            Join(6, 1), Join(6, 2),
            Join(7, 2), Join(7, 4),
            Join(8, 1), Join(8, 3),
            Join(9, 2), Join(9, 5),
            Join(10, 1), Join(10, 4),
            Join(11, 1), Join(11, 2), Join(11, 5),
            Join(12, 2), Join(12, 3),
            Join(13, 1), Join(13, 4),
            Join(14, 2), Join(14, 5),
            Join(15, 1), Join(15, 3));

        modelBuilder.Entity<Offer>().HasData(
            Offer(1, 1, "Ravi", 9200000m, OfferStatus.Pending, 1),
            Offer(2, 1, "Meena", 9400000m, OfferStatus.Pending, 2),
            Offer(3, 2, "Arun", 8000000m, OfferStatus.Pending, 3),
            Offer(4, 6, "Kiran", 8700000m, OfferStatus.Pending, 4),
            Offer(5, 11, "Sana", 8900000m, OfferStatus.Pending, 5));
    }

    private static Listing Listing(int id, string title, string city, decimal price,
        ListingStatus status, int day) => new()
        {
            Id = id,
            Title = title,
            City = city,
            AskingPrice = price,
            Status = status,
            CreatedAt = SeedDate.AddDays(day)
        };

    private static ListingAmenity Join(int listingId, int amenityId) => new()
    {
        ListingId = listingId,
        AmenityId = amenityId
    };

    private static Offer Offer(int id, int listingId, string buyerName, decimal amount,
        OfferStatus status, int day) => new()
        {
            Id = id,
            ListingId = listingId,
            BuyerName = buyerName,
            OfferAmount = amount,
            Status = status,
            CreatedAt = SeedDate.AddDays(day)
        };
}
