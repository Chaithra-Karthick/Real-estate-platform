using Microsoft.EntityFrameworkCore;
using RealEstate.Application.DTOs;
using RealEstate.Application.Exceptions;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Application.Services;

public sealed class OfferService(
    IListingRepository listingRepository,
    IOfferRepository offerRepository,
    IUnitOfWork unitOfWork) : IOfferService
{
    public async Task<OfferDto> SubmitAsync(int listingId, SubmitOfferRequest request,
        CancellationToken cancellationToken = default)
    {
        var listing = await listingRepository.GetByIdAsync(listingId, cancellationToken)
            ?? throw new NotFoundException($"Listing {listingId} was not found.");
        if (listing.Status != ListingStatus.Active)
        {
            throw new ValidationException("Offers can only be submitted for active listings.");
        }

        if (await offerRepository.HasPendingOfferAsync(listingId, request.BuyerName, cancellationToken))
        {
            throw new ConflictException("A pending offer already exists for this buyer and listing.");
        }

        var offer = new Offer
        {
            ListingId = listingId,
            BuyerName = request.BuyerName.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            OfferAmount = request.OfferAmount,
            Status = OfferStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        offerRepository.Add(offer);
        try
        {
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
        {
            throw new ConflictException("A pending offer already exists for this buyer and listing.", exception);
        }

        return ListingMapper.ToOfferDto(offer);
    }

    public async Task AcceptAsync(int id, CancellationToken cancellationToken = default)
    {
        await unitOfWork.BeginTransactionAsync(cancellationToken);
        try
        {
            var selectedOffer = await offerRepository.GetForAcceptanceAsync(id, cancellationToken)
                ?? throw new NotFoundException($"Offer {id} was not found.");

            if (selectedOffer.Status != OfferStatus.Pending)
            {
                throw new ValidationException("Only pending offers can be accepted.");
            }
            if (selectedOffer.Listing.Status != ListingStatus.Active)
            {
                throw new ValidationException("Offers can only be accepted for active listings.");
            }

            selectedOffer.Status = OfferStatus.Accepted;
            selectedOffer.Listing.Status = ListingStatus.Sold;
            foreach (var offer in selectedOffer.Listing.Offers.Where(o =>
                         o.Id != selectedOffer.Id && o.Status == OfferStatus.Pending))
            {
                offer.Status = OfferStatus.Rejected;
            }

            await unitOfWork.SaveChangesAsync(cancellationToken);
            await unitOfWork.CommitTransactionAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            await unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw new ConflictException("The listing was modified by another agent.", exception);
        }
        catch (Exception)
        {
            await unitOfWork.RollbackTransactionAsync(cancellationToken);
            throw;
        }
    }

    public async Task RejectAsync(int id, CancellationToken cancellationToken = default)
    {
        var offer = await offerRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Offer {id} was not found.");
        if (offer.Status != OfferStatus.Pending)
        {
            throw new ValidationException("Only pending offers can be rejected.");
        }

        offer.Status = OfferStatus.Rejected;
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
