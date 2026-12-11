using Moq;
using RealEstate.Application.DTOs;
using RealEstate.Application.Exceptions;
using RealEstate.Application.Interfaces;
using RealEstate.Application.Services;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;
using Xunit;

namespace RealEstate.Tests.Unit;

public sealed class ListingServiceTests
{
    [Fact]
    public async Task Search_MultipleAmenities_UsesAndLogic()
    {
        var repository = new Mock<IListingRepository>();
        repository        .Setup(x => x.SearchAsync(
            null, null, null,
            It.Is<IReadOnlyList<int>>(ids => ids.SequenceEqual(new[] { 1, 2 })),
            "Newest", 1, 10,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((new List<Listing>
            {
                new()
                {
                    Id = 1,
                    Title = "Both",
                    City = "Bangalore",
                    AskingPrice = 100,
                    Amenities =
                    [
                        new Amenity { Id = 1, Name = "Pool" },
                        new Amenity { Id = 2, Name = "Gym" }
                    ]
                }
            }, 1));

        var service = new ListingService(repository.Object, Mock.Of<IUnitOfWork>());
        var result = await service.SearchAsync(new ListingSearchRequest(
            null, null, null, [1, 2], "Newest", 1, 10));

        Assert.Single(result.Items);
        Assert.Equal(2, result.Items[0].Amenities.Count);
        repository.VerifyAll();
    }

    [Fact]
    public void ListingValidation_RejectsInvalidRequest()
    {
        var validator = new Application.Validators.CreateListingRequestValidator();
        var result = validator.Validate(new CreateListingRequest("", "", 0, 0, []));
        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, x => x.PropertyName == "Title");
        Assert.Contains(result.Errors, x => x.PropertyName == "AskingPrice");
    }

    [Fact]
    public async Task Delete_SoldListing_ThrowsConflict()
    {
        var listing = new Listing
        {
            Id = 1,
            Status = ListingStatus.Sold,
            RowVersion = [1]
        };
        var repository = new Mock<IListingRepository>();
        repository.Setup(x => x.GetByIdAsync(1, It.IsAny<CancellationToken>()))
            .ReturnsAsync(listing);

        var service = new ListingService(repository.Object, Mock.Of<IUnitOfWork>());

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.DeleteAsync(1,
                new DeleteListingRequest(Convert.ToBase64String([1]))));
    }

    [Fact]
    public async Task Delete_ActiveListingWithPendingOffer_ThrowsConflict()
    {
        var listing = new Listing
        {
            Id = 1,
            Status = ListingStatus.Active,
            RowVersion = [1],
            Offers =
            [
                new Offer { Id = 1, ListingId = 1, Status = OfferStatus.Pending }
            ]
        };
        var repository = new Mock<IListingRepository>();
        repository.Setup(x => x.GetByIdAsync(1, It.IsAny<CancellationToken>()))
            .ReturnsAsync(listing);

        var service = new ListingService(repository.Object, Mock.Of<IUnitOfWork>());

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.DeleteAsync(1,
                new DeleteListingRequest(Convert.ToBase64String([1]))));
    }
}
