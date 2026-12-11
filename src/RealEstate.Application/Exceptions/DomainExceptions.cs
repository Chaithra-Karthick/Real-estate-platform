namespace RealEstate.Application.Exceptions;

public sealed class ConflictException : Exception
{
    public ConflictException(string message) : base(message) { }
    public ConflictException(string message, Exception innerException) : base(message, innerException) { }
}

public sealed class ValidationException : Exception
{
    public ValidationException(string message) : base(message) { }
    public ValidationException(string message, Exception innerException) : base(message, innerException) { }
}

public sealed class NotFoundException(string message) : Exception(message);

public sealed class AuthenticationException(string message) : Exception(message);
