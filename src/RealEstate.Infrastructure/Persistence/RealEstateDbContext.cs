using Microsoft.EntityFrameworkCore;
using RealEstate.Domain.Entities;

namespace RealEstate.Infrastructure.Persistence;

public sealed class RealEstateDbContext(DbContextOptions<RealEstateDbContext> options)
    : DbContext(options)
{
    public DbSet<Listing> Listings => Set<Listing>();
    public DbSet<Amenity> Amenities => Set<Amenity>();
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<ListingAmenity> ListingAmenities => Set<ListingAmenity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RealEstateDbContext).Assembly);
        if (Database.ProviderName == "Microsoft.EntityFrameworkCore.Sqlite")
        {
            modelBuilder.Entity<Listing>()
                .Property(x => x.RowVersion)
                .HasDefaultValueSql("randomblob(8)");
        }
        SeedData.Configure(modelBuilder);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        SetSqliteRowVersions();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess,
        CancellationToken cancellationToken = default)
    {
        SetSqliteRowVersions();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void SetSqliteRowVersions()
    {
        if (Database.ProviderName != "Microsoft.EntityFrameworkCore.Sqlite")
        {
            return;
        }

        foreach (var entry in ChangeTracker.Entries<Listing>()
                     .Where(e => e.State is EntityState.Added or EntityState.Modified))
        {
            entry.Property(e => e.RowVersion).CurrentValue = Guid.NewGuid().ToByteArray();
        }
    }
}
