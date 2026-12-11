using RealEstate.Application.DTOs;
using RealEstate.Application.Interfaces;

namespace RealEstate.Application.Services;

public sealed class AnalyticsService(IAnalyticsRepository repository) : IAnalyticsService
{
    public Task<IReadOnlyList<AnalyticsSummaryDto>> GetSummaryAsync(
        CancellationToken cancellationToken = default) =>
        repository.GetSummaryAsync(cancellationToken);
}
