using FluentValidation;
using RealEstate.Application.DTOs;

namespace RealEstate.Application.Validators;

public sealed class SubmitOfferRequestValidator : AbstractValidator<SubmitOfferRequest>
{
    public SubmitOfferRequestValidator()
    {
        RuleFor(x => x.BuyerName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.OfferAmount).GreaterThan(0);
        RuleFor(x => x.PhoneNumber)
            .NotEmpty()
            .MaximumLength(20)
            .Matches(@"^[0-9+\-\s()]{7,20}$")
            .WithMessage("Phone number must contain 7-20 digits or phone symbols.");
    }
}

public sealed class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.UserName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Password).MaximumLength(200)
            .When(x => x.Password is not null);
        RuleFor(x => x.Role).Must(role => role is "Agent" or "Buyer")
            .WithMessage("Role must be Agent or Buyer.");
    }
}
