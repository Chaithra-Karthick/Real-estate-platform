using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RealEstate.Application.DTOs;
using RealEstate.Application.Interfaces;

namespace RealEstate.API.Controllers;

[ApiController]
[Route("api")]
public sealed class OffersController(IOfferService service) : ControllerBase
{
    [Authorize(Roles = "Buyer")]
    [HttpPost("listings/{id:int}/offers")]
    public async Task<ActionResult<OfferDto>> Submit(int id, SubmitOfferRequest request,
        CancellationToken cancellationToken)
    {
        var result = await service.SubmitAsync(id, request, cancellationToken);
        return CreatedAtAction(nameof(Submit), new { id }, result);
    }

    [Authorize(Roles = "Agent")]
    [HttpPost("offers/{id:int}/accept")]
    public async Task<IActionResult> Accept(int id,
        CancellationToken cancellationToken)
    {
        await service.AcceptAsync(id, cancellationToken);
        return NoContent();
    }

    [Authorize(Roles = "Agent")]
    [HttpPatch("offers/{id:int}/reject")]
    public async Task<IActionResult> Reject(int id,
        CancellationToken cancellationToken)
    {
        await service.RejectAsync(id, cancellationToken);
        return NoContent();
    }
}
