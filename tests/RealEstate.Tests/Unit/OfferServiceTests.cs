using Microsoft.EntityFrameworkCore;
using Moq;
using RealEstate.Application.DTOs;
using RealEstate.Application.Exceptions;
using RealEstate.Application.Interfaces;
using RealEstate.Application.Services;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;
using Xunit;

namespace RealEstate.Tests.Unit;

public sealed class OfferServiceTests
{
    [Fact]
    public async Task AcceptOffer_AutoRejectsOtherPendingOffers()
    {
        var listing = new Listing
        {
            Id = 10,
            Status = ListingStatus.Active,
            Offers =
            [
                new Offer { Id = 1, ListingId = 10, Status = OfferStatus.Pending },
                new Offer { Id = 2, ListingId = 10, Status = OfferStatus.Pending }
            ]
        };
        listing.Offers.First().Listing = listing;
        listing.Offers.Last().Listing = listing;
        var offerRepository = new Mock<IOfferRepository>();
        offerRepository.Setup(x => x.GetForAcceptanceAsync(1, It.IsAny<CancellationToken>()))
            .ReturnsAsync(listing.Offers.First());
        var unitOfWork = new Mock<IUnitOfWork>();

        var service = new OfferService(
            Mock.Of<IListingRepository>(), offerRepository.Object, unitOfWork.Object);
        await service.AcceptAsync(1);

        Assert.Equal(OfferStatus.Accepted, listing.Offers.First().Status);
        Assert.Equal(OfferStatus.Rejected, listing.Offers.Last().Status);
        Assert.Equal(ListingStatus.Sold, listing.Status);
        unitOfWork.Verify(x => x.BeginTransactionAsync(It.IsAny<CancellationToken>()), Times.Once);
        unitOfWork.Verify(x => x.CommitTransactionAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task ConcurrentAccept_ReturnsConflict()
    {
        var listing = new Listing
        {
            Id = 10,
            Status = ListingStatus.Active,
            Offers =
            [
                new Offer { Id = 1, ListingId = 10, Status = OfferStatus.Pending }
            ]
        };
        listing.Offers.First().Listing = listing;
        var offerRepository = new Mock<IOfferRepository>();
        offerRepository.Setup(x => x.GetForAcceptanceAsync(1, It.IsAny<CancellationToken>()))
            .ReturnsAsync(listing.Offers.First());
        var unitOfWork = new Mock<IUnitOfWork>();
        unitOfWork.Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ThrowsAsync(new DbUpdateConcurrencyException("Conflict"));

        var service = new OfferService(
            Mock.Of<IListingRepository>(), offerRepository.Object, unitOfWork.Object);

        await Assert.ThrowsAsync<ConflictException>(() => service.AcceptAsync(1));
        unitOfWork.Verify(x => x.RollbackTransactionAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public void OfferValidation_RejectsInvalidRequest()
    {
        var validator = new Application.Validators.SubmitOfferRequestValidator();
        var result = validator.Validate(new SubmitOfferRequest("", 0, ""));
        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, x => x.PropertyName == "BuyerName");
        Assert.Contains(result.Errors, x => x.PropertyName == "PhoneNumber");
        Assert.Contains(result.Errors, x => x.PropertyName == "OfferAmount");
    }
}
