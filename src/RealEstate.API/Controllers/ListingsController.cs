using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RealEstate.Application.DTOs;
using RealEstate.Application.Interfaces;
using RealEstate.Domain.Enums;

namespace RealEstate.API.Controllers;

[ApiController]
[Route("api/listings")]
public sealed class ListingsController(IListingService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet]
    public Task<PagedResult<ListingDto>> Search(
        [FromQuery] string? city,
        [FromQuery] decimal? maxPrice,
        [FromQuery] ListingStatus? status,
        [FromQuery] int[]? amenityIds,
        [FromQuery] string sortBy = "Newest",
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default) =>
        service.SearchAsync(new ListingSearchRequest(
            city, maxPrice, status, amenityIds, sortBy, pageNumber, pageSize),
            cancellationToken);

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public Task<ListingDetailDto> Get(int id,
        CancellationToken cancellationToken = default) =>
        service.GetAsync(id, cancellationToken);

    [Authorize(Roles = "Agent")]
    [HttpPost]
    public async Task<ActionResult<ListingDetailDto>> Create(
        CreateListingRequest request,
        CancellationToken cancellationToken)
    {
        var result = await service.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = result.Id }, result);
    }

    [Authorize(Roles = "Agent")]
    [HttpPut("{id:int}")]
    public Task<ListingDetailDto> Update(int id, UpdateListingRequest request,
        CancellationToken cancellationToken = default) =>
        service.UpdateAsync(id, request, cancellationToken);

    [Authorize(Roles = "Agent")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, DeleteListingRequest request,
        CancellationToken cancellationToken = default)
    {
        await service.DeleteAsync(id, request, cancellationToken);
        return NoContent();
    }
}
