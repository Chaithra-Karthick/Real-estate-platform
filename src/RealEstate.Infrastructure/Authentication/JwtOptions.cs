namespace RealEstate.Infrastructure.Authentication;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";
    public string Issuer { get; init; } = string.Empty;
    public string Audience { get; init; } = string.Empty;
    public string Key { get; init; } = string.Empty;
    public int ExpiryMinutes { get; init; } = 60;
}

public sealed class AuthenticationOptions
{
    public const string SectionName = "Authentication";
    public IReadOnlyList<DemoUserOptions> DemoUsers { get; init; } =
        Array.Empty<DemoUserOptions>();
}

public sealed class DemoUserOptions
{
    public string UserName { get; init; } = string.Empty;
    public string Password { get; init; } = string.Empty;
    public string Role { get; init; } = string.Empty;
}
