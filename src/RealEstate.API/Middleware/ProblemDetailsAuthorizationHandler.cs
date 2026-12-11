using System.Net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authorization.Policy;
using Microsoft.AspNetCore.Mvc;

namespace RealEstate.API.Middleware;

public sealed class ProblemDetailsAuthorizationHandler
    : IAuthorizationMiddlewareResultHandler
{
    public async Task HandleAsync(
        RequestDelegate next,
        HttpContext context,
        AuthorizationPolicy policy,
        PolicyAuthorizationResult authorizeResult)
    {
        if (authorizeResult.Challenged)
        {
            await WriteProblemAsync(context, HttpStatusCode.Unauthorized,
                "Authentication is required.");
            return;
        }

        if (authorizeResult.Forbidden)
        {
            await WriteProblemAsync(context, HttpStatusCode.Forbidden,
                "The authenticated user does not have permission.");
            return;
        }

        await next(context);
    }

    private static async Task WriteProblemAsync(
        HttpContext context,
        HttpStatusCode status,
        string detail)
    {
        var problem = new ProblemDetails
        {
            Status = (int)status,
            Title = status == HttpStatusCode.Unauthorized
                ? "Unauthorized"
                : "Forbidden",
            Detail = detail,
            Instance = context.Request.Path
        };

        context.Response.StatusCode = problem.Status.Value;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(problem);
    }
}
