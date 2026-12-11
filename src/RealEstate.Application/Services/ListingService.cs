using RealEstate.Application.DTOs;
using RealEstate.Application.Exceptions;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Entities;
using RealEstate.Domain.Enums;

namespace RealEstate.Application.Services;

public sealed class ListingService(
    IListingRepository repository,
    IUnitOfWork unitOfWork) : IListingService
{
    public async Task<ListingDetailDto> CreateAsync(CreateListingRequest request,
        CancellationToken cancellationToken = default)
    {
        var amenities = await repository.GetAmenitiesAsync(request.AmenityIds, cancellationToken);
        EnsureAmenitiesExist(request.AmenityIds, amenities);

        var listing = new Listing
        {
            Title = request.Title.Trim(),
            City = request.City.Trim(),
            AskingPrice = request.AskingPrice,
            ImageUrl = NormalizeImageUrl(request.ImageUrl),
            Status = request.Status,
            CreatedAt = DateTime.UtcNow,
            Amenities = amenities.ToList()
        };

        repository.Add(listing);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ListingMapper.ToDetailDto(listing);
    }

    public async Task<ListingDetailDto> UpdateAsync(int id, UpdateListingRequest request,
        CancellationToken cancellationToken = default)
    {
        var listing = await GetTrackedListingAsync(id, cancellationToken);
        EnsureRowVersion(listing, request.RowVersion);
        if (listing.Status == ListingStatus.Sold)
        {
            throw new ValidationException("A sold listing cannot be edited.");
        }

        var amenities = await repository.GetAmenitiesAsync(request.AmenityIds, cancellationToken);
        EnsureAmenitiesExist(request.AmenityIds, amenities);

        listing.Title = request.Title.Trim();
        listing.City = request.City.Trim();
        listing.AskingPrice = request.AskingPrice;
        listing.ImageUrl = NormalizeImageUrl(request.ImageUrl);
        listing.Status = request.Status;
        listing.Amenities.Clear();
        foreach (var amenity in amenities)
        {
            listing.Amenities.Add(amenity);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ListingMapper.ToDetailDto(listing);
    }

    public async Task DeleteAsync(int id, DeleteListingRequest request,
        CancellationToken cancellationToken = default)
    {
        var listing = await GetTrackedListingAsync(id, cancellationToken);
        EnsureRowVersion(listing, request.RowVersion);
        if (listing.Status == ListingStatus.Sold)
        {
            throw new ConflictException("A sold listing cannot be deleted.");
        }

        if (listing.Offers.Any(x => x.Status == OfferStatus.Pending))
        {
            throw new ConflictException(
                "The listing has pending offers and cannot be deleted.");
        }

        repository.Remove(listing);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task<ListingDetailDto> GetAsync(int id,
        CancellationToken cancellationToken = default)
    {
        var listing = await repository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Listing {id} was not found.");
        return ListingMapper.ToDetailDto(listing);
    }

    public async Task<PagedResult<ListingDto>> SearchAsync(ListingSearchRequest request,
        CancellationToken cancellationToken = default)
    {
        var (items, totalCount) = await repository.SearchAsync(
            request.City,
            request.MaxPrice,
            request.Status,
            request.AmenityIds,
            request.SortBy,
            request.PageNumber,
            request.PageSize,
            cancellationToken);

        return new PagedResult<ListingDto>(
            items.Select(ListingMapper.ToDto).ToList(),
            totalCount,
            request.PageNumber,
            request.PageSize);
    }

    private async Task<Listing> GetTrackedListingAsync(int id,
        CancellationToken cancellationToken)
    {
        return await repository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"Listing {id} was not found.");
    }

    private static void EnsureAmenitiesExist(IReadOnlyList<int> ids,
        IReadOnlyList<Amenity> amenities)
    {
        if (ids.Distinct().Count() != amenities.Count)
        {
            throw new ValidationException("One or more amenities are invalid.");
        }
    }

    private static void EnsureRowVersion(Listing listing, string rowVersion)
    {
        byte[] requested;
        try
        {
            requested = Convert.FromBase64String(rowVersion);
        }
        catch (FormatException exception)
        {
            throw new ValidationException("RowVersion must be a valid Base64 value.", exception);
        }

        if (!listing.RowVersion.AsSpan().SequenceEqual(requested))
        {
            throw new ConflictException("The listing was modified by another request.");
        }
    }

    private static string? NormalizeImageUrl(string? imageUrl)
    {
        return string.IsNullOrWhiteSpace(imageUrl)
            ? null
            : imageUrl.Trim();
    }
}
