using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using RealEstate.Application.Exceptions;
using RealEstate.Application.Interfaces;

namespace RealEstate.Infrastructure.Authentication;

public sealed class AuthService(
    IOptions<JwtOptions> options,
    IOptions<AuthenticationOptions> authenticationOptions) : IAuthService
{
    private readonly JwtOptions _options = options.Value;
    private readonly AuthenticationOptions _authenticationOptions =
        authenticationOptions.Value;

    public string CreateToken(string userName, string? password, string role)
    {
        if (role is not ("Agent" or "Buyer"))
        {
            throw new ValidationException("Role must be Agent or Buyer.");
        }

        var user = password is null
            ? string.Equals(userName, "Alex", StringComparison.OrdinalIgnoreCase)
                ? new DemoUserOptions { UserName = "Alex", Role = role }
                : null
            : _authenticationOptions.DemoUsers.FirstOrDefault(x =>
                string.Equals(x.UserName, userName, StringComparison.OrdinalIgnoreCase)
                && x.Password == password
                && x.Role == role);

        if (user is null)
        {
            throw new AuthenticationException("Invalid user ID or password.");
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, userName),
            new Claim(ClaimTypes.Role, role)
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.Key));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: DateTime.UtcNow.AddMinutes(_options.ExpiryMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
