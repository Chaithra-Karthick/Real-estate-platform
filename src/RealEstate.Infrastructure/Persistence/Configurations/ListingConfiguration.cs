using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Infrastructure.Persistence.Configurations;

public sealed class ListingConfiguration : IEntityTypeConfiguration<Listing>
{
    public void Configure(EntityTypeBuilder<Listing> builder)
    {
        builder.ToTable("Listings");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Title).HasMaxLength(200).IsRequired();
        builder.Property(x => x.City).HasMaxLength(100).IsRequired();
        builder.Property(x => x.AskingPrice).HasPrecision(18, 2);
        builder.Property(x => x.ImageUrl).HasMaxLength(2048);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.CreatedAt).HasColumnType("datetime2");
        builder.Property(x => x.RowVersion).IsRowVersion();
        builder.HasIndex(x => x.City);
        builder.HasIndex(x => x.Status);

        builder.HasMany(x => x.Amenities)
            .WithMany(x => x.Listings)
            .UsingEntity<ListingAmenity>(
                right => right.HasOne<Amenity>().WithMany().HasForeignKey(x => x.AmenityId),
                left => left.HasOne<Listing>().WithMany().HasForeignKey(x => x.ListingId),
                join => join.HasKey(x => new { x.ListingId, x.AmenityId }));

        builder.HasMany(x => x.Offers)
            .WithOne(x => x.Listing)
            .HasForeignKey(x => x.ListingId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
