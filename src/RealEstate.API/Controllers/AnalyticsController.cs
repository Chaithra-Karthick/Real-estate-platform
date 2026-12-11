using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RealEstate.Application.DTOs;
using RealEstate.Application.Interfaces;

namespace RealEstate.API.Controllers;

[ApiController]
[Route("api/analytics")]
public sealed class AnalyticsController(IAnalyticsService service) : ControllerBase
{
    [Authorize(Roles = "Agent")]
    [HttpGet("summary")]
    public Task<IReadOnlyList<AnalyticsSummaryDto>> Summary(
        CancellationToken cancellationToken = default) =>
        service.GetSummaryAsync(cancellationToken);
}
