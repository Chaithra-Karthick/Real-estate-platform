using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using RealEstate.Infrastructure.Persistence;

#nullable disable

namespace RealEstate.Infrastructure.Persistence.Migrations;

[DbContext(typeof(RealEstateDbContext))]
[Migration("20261209000000_InitialCreate")]
public sealed partial class InitialCreate : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Amenities",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Name = table.Column<string>(maxLength: 100, nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_Amenities", x => x.Id));

        migrationBuilder.CreateTable(
            name: "Listings",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Title = table.Column<string>(maxLength: 200, nullable: false),
                City = table.Column<string>(maxLength: 100, nullable: false),
                AskingPrice = table.Column<decimal>(precision: 18, scale: 2, nullable: false),
                Status = table.Column<string>(maxLength: 20, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                RowVersion = table.Column<byte[]>(type: "rowversion", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_Listings", x => x.Id));

        migrationBuilder.CreateTable(
            name: "ListingAmenities",
            columns: table => new
            {
                ListingId = table.Column<int>(nullable: false),
                AmenityId = table.Column<int>(nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ListingAmenities", x => new { x.ListingId, x.AmenityId });
                table.ForeignKey(
                    name: "FK_ListingAmenities_Amenities_AmenityId",
                    column: x => x.AmenityId,
                    principalTable: "Amenities",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_ListingAmenities_Listings_ListingId",
                    column: x => x.ListingId,
                    principalTable: "Listings",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Offers",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                ListingId = table.Column<int>(nullable: false),
                BuyerName = table.Column<string>(maxLength: 100, nullable: false),
                OfferAmount = table.Column<decimal>(precision: 18, scale: 2, nullable: false),
                Status = table.Column<string>(maxLength: 20, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Offers", x => x.Id);
                table.ForeignKey(
                    name: "FK_Offers_Listings_ListingId",
                    column: x => x.ListingId,
                    principalTable: "Listings",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(name: "IX_Amenities_Name", table: "Amenities", column: "Name", unique: true);
        migrationBuilder.CreateIndex(name: "IX_Listings_City", table: "Listings", column: "City");
        migrationBuilder.CreateIndex(name: "IX_Listings_Status", table: "Listings", column: "Status");
        migrationBuilder.CreateIndex(name: "IX_ListingAmenities_AmenityId", table: "ListingAmenities", column: "AmenityId");
        migrationBuilder.CreateIndex(name: "IX_Offers_ListingId", table: "Offers", column: "ListingId");
        migrationBuilder.CreateIndex(
            name: "IX_Offers_ListingId_BuyerName",
            table: "Offers",
            columns: new[] { "ListingId", "BuyerName" },
            unique: true,
            filter: "[Status] = 'Pending'");

        migrationBuilder.InsertData("Amenities", new[] { "Id", "Name" }, new object[,]
        {
            { 1, "Pool" }, { 2, "Gym" }, { 3, "Parking" }, { 4, "EV Charger" }, { 5, "Balcony" }
        });

        migrationBuilder.InsertData("Listings",
            new[] { "Id", "Title", "City", "AskingPrice", "Status", "CreatedAt" },
            new object[,]
        {
            { 1, "Lake View Apartment", "Bangalore", 9500000m, "Active", new DateTime(2026,1,2,0,0,0,DateTimeKind.Utc) },
            { 2, "Tech Park Residency", "Bangalore", 8200000m, "Active", new DateTime(2026,1,3,0,0,0,DateTimeKind.Utc) },
            { 3, "Garden Villas", "Bangalore", 12500000m, "Sold", new DateTime(2026,1,4,0,0,0,DateTimeKind.Utc) },
            { 4, "Central Heights", "Bangalore", 7100000m, "Active", new DateTime(2026,1,5,0,0,0,DateTimeKind.Utc) },
            { 5, "Greenwood Homes", "Bangalore", 10800000m, "Active", new DateTime(2026,1,6,0,0,0,DateTimeKind.Utc) },
            { 6, "Marina Bay Flat", "Chennai", 8900000m, "Active", new DateTime(2026,1,7,0,0,0,DateTimeKind.Utc) },
            { 7, "Anna Nagar Villa", "Chennai", 13200000m, "Sold", new DateTime(2026,1,8,0,0,0,DateTimeKind.Utc) },
            { 8, "OMR Smart Home", "Chennai", 7800000m, "Active", new DateTime(2026,1,9,0,0,0,DateTimeKind.Utc) },
            { 9, "T Nagar Apartment", "Chennai", 6800000m, "Active", new DateTime(2026,1,10,0,0,0,DateTimeKind.Utc) },
            { 10, "Besant Nagar Residence", "Chennai", 11700000m, "Active", new DateTime(2026,1,11,0,0,0,DateTimeKind.Utc) },
            { 11, "Hitech City Tower", "Hyderabad", 9100000m, "Active", new DateTime(2026,1,12,0,0,0,DateTimeKind.Utc) },
            { 12, "Banjara Hills Villa", "Hyderabad", 15400000m, "Sold", new DateTime(2026,1,13,0,0,0,DateTimeKind.Utc) },
            { 13, "Gachibowli Residence", "Hyderabad", 8450000m, "Active", new DateTime(2026,1,14,0,0,0,DateTimeKind.Utc) },
            { 14, "Kompally Homes", "Hyderabad", 10200000m, "Active", new DateTime(2026,1,15,0,0,0,DateTimeKind.Utc) },
            { 15, "Financial District Flat", "Hyderabad", 7600000m, "Active", new DateTime(2026,1,16,0,0,0,DateTimeKind.Utc) }
        });

        migrationBuilder.InsertData("ListingAmenities",
            new[] { "ListingId", "AmenityId" }, new object[,]
        {
            { 1,1 }, {1,2}, {1,3}, {2,1}, {2,4}, {3,2}, {3,3}, {3,5},
            {4,1}, {4,2}, {5,3}, {5,5}, {6,1}, {6,2}, {7,2}, {7,4},
            {8,1}, {8,3}, {9,2}, {9,5}, {10,1}, {10,4}, {11,1}, {11,2},
            {11,5}, {12,2}, {12,3}, {13,1}, {13,4}, {14,2}, {14,5},
            {15,1}, {15,3}
        });

        migrationBuilder.InsertData("Offers",
            new[] { "Id", "ListingId", "BuyerName", "OfferAmount", "Status", "CreatedAt" },
            new object[,]
        {
            { 1,1,"Ravi",9200000m,"Pending",new DateTime(2026,1,2,0,0,0,DateTimeKind.Utc) },
            { 2,1,"Meena",9400000m,"Pending",new DateTime(2026,1,3,0,0,0,DateTimeKind.Utc) },
            { 3,2,"Arun",8000000m,"Pending",new DateTime(2026,1,4,0,0,0,DateTimeKind.Utc) },
            { 4,6,"Kiran",8700000m,"Pending",new DateTime(2026,1,5,0,0,0,DateTimeKind.Utc) },
            { 5,11,"Sana",8900000m,"Pending",new DateTime(2026,1,6,0,0,0,DateTimeKind.Utc) }
        });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "Offers");
        migrationBuilder.DropTable(name: "ListingAmenities");
        migrationBuilder.DropTable(name: "Listings");
        migrationBuilder.DropTable(name: "Amenities");
    }
}
