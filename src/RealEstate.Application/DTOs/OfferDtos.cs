namespace RealEstate.Application.DTOs;

public sealed record SubmitOfferRequest(string BuyerName, decimal OfferAmount,
    string PhoneNumber);

public sealed record LoginRequest(string UserName, string? Password, string Role);

public sealed record LoginResponse(string Token);
