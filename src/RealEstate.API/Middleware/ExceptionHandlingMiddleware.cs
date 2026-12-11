using System.Net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealEstate.Application.Exceptions;

namespace RealEstate.API.Middleware;

public sealed class ExceptionHandlingMiddleware(
    RequestDelegate next,
    ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception exception)
        {
            await WriteProblemAsync(context, exception);
        }
    }

    private async Task WriteProblemAsync(HttpContext context, Exception exception)
    {
        var status = exception switch
        {
            ConflictException => HttpStatusCode.Conflict,
            DbUpdateConcurrencyException => HttpStatusCode.Conflict,
            AuthenticationException => HttpStatusCode.Unauthorized,
            ValidationException => HttpStatusCode.BadRequest,
            NotFoundException => HttpStatusCode.NotFound,
            _ => HttpStatusCode.InternalServerError
        };

        if (status == HttpStatusCode.Conflict)
        {
            logger.LogWarning(exception, "Concurrency or conflict error");
        }
        else if (status == HttpStatusCode.InternalServerError)
        {
            logger.LogError(exception, "Unhandled API error");
        }

        var problem = new ProblemDetails
        {
            Status = (int)status,
            Title = status switch
            {
                HttpStatusCode.Conflict => "Conflict",
                HttpStatusCode.Unauthorized => "Authentication failed",
                HttpStatusCode.BadRequest => "Validation failed",
                HttpStatusCode.NotFound => "Resource not found",
                _ => "An unexpected error occurred"
            },
            Detail = status == HttpStatusCode.InternalServerError
                ? "An unexpected error occurred."
                : exception.Message,
            Instance = context.Request.Path
        };

        context.Response.StatusCode = problem.Status.Value;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(problem);
    }
}
