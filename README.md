# Real Estate Listing & Offer Platform

Production-oriented full-stack solution with ASP.NET Core 8, EF Core, JWT
authentication, Angular 20 standalone components, and Angular Material.

## Architecture

```text
Angular 20 (Standalone + Material)
          |
          | HTTP + Bearer JWT
          v
ASP.NET Core API
  Controllers -> Application Services -> Repositories -> EF Core
                         |
                         v
                    SQLite (Development) / SQL Server (Production)

RealEstate.Domain: entities and enums
RealEstate.Application: DTOs, validators, interfaces, services
RealEstate.Infrastructure: DbContext, mappings, migrations, repositories, JWT
RealEstate.API: controllers, middleware, authentication
RealEstate.Tests: xUnit unit and integration tests
```

## Setup

### Backend

1. Install .NET 8 SDK.
2. From the solution folder:

```powershell
dotnet restore
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet run --project ".\src\RealEstate.API\RealEstate.API.csproj" --urls "http://localhost:5228"
```

Development uses SQLite and creates/upgrades `realestate.db` automatically. The API
runs at `http://localhost:5228`; Swagger is available in Development.

### Frontend

```powershell
cd client-app
npm install
npm start
```

The Angular app runs at `http://localhost:4200`.

## Authentication

`POST /api/auth/login`

The PDF-compatible request is:

```json
{ "userName": "Alex", "role": "Buyer" }
```

The UI also supports demo password credentials:

```json
{
  "userName": "buyer",
  "password": "buyer123",
  "role": "Buyer"
}
```

Demo users:

| User ID | Password | Role |
|---|---|---|
| `buyer` | `buyer123` | Buyer |
| `agent` | `agent123` | Agent |

Roles are `Agent` and `Buyer`. The response contains a JWT. The Angular interceptor
adds `Authorization: Bearer <token>` to API requests. Agent and Buyer routes are
guarded by role.

## API

| Method | Endpoint | Role |
|---|---|---|
| POST | `/api/auth/login` | Anonymous |
| GET | `/api/listings` | Anonymous |
| GET | `/api/listings/{id}` | Anonymous |
| POST | `/api/listings` | Agent |
| PUT | `/api/listings/{id}` | Agent |
| DELETE | `/api/listings/{id}` | Agent |
| POST | `/api/listings/{id}/offers` | Buyer |
| PATCH | `/api/offers/{id}/reject` | Agent |
| POST | `/api/offers/{id}/accept` | Agent |
| GET | `/api/analytics/summary` | Agent |

Search query parameters:

- `city`
- `maxPrice`
- `status`
- `amenityIds` (repeat parameter; every selected amenity is required)
- `sortBy=Newest|PriceAsc|PriceDesc`
- `pageNumber`
- `pageSize`

## Concurrency

Listings use SQL Server `rowversion` or SQLite-generated row-version bytes and EF
Core optimistic concurrency. The `RowVersion` is returned as Base64 in listing DTOs.
Updates and deletes send that
value back; mismatches produce RFC7807 `409 Conflict`. Offer acceptance runs in
one database transaction and updates the selected offer, listing status, and all
other pending offers. A concurrent accept of another offer encounters the listing
rowversion conflict and rolls back.

## Tests

```powershell
dotnet test RealEstatePlatform.sln
```

The test suite covers multi-amenity AND search, offer acceptance auto-rejection,
concurrency conflicts, listing/offer validation, and API integration flows.

## AI Usage Notes

- AI assistance was used to scaffold the ASP.NET Core architecture, Angular
  standalone components, JWT flow, and test structure.
- AI initially generated exact city matching; it was caught and changed to
  case-insensitive partial SQL matching for a better search experience.
- AI generated a decimal `Average` query that SQLite cannot translate; it was
  caught and replaced with provider-specific SQL aggregation for SQLite.
- AI-generated integration tests initially reused a sold listing; that edge case
  was caught and tests now create their own active listing before submitting an offer.
