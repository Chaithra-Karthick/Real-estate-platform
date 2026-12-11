using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using RealEstate.Application.DTOs;
using RealEstate.Domain.Enums;
using RealEstate.Infrastructure.Persistence;
using Xunit;

namespace RealEstate.Tests.Integration;

public sealed class ApiIntegrationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public ApiIntegrationTests(CustomWebApplicationFactory factory) => _factory = factory;

    [Fact]
    public async Task Login_ReturnsJwt()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login",
            new LoginRequest("agent", "agent123", "Agent"));
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<LoginResponse>();
        Assert.False(string.IsNullOrWhiteSpace(body?.Token));
    }

    [Fact]
    public async Task Login_WithoutPassword_ReturnsJwt()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login",
            new LoginRequest("Alex", null, "Buyer"));
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<LoginResponse>();
        Assert.False(string.IsNullOrWhiteSpace(body?.Token));
    }

    [Fact]
    public async Task CreateListing_AsAgent_Succeeds()
    {
        var client = await AuthenticatedClientAsync("Agent");
        var response = await client.PostAsJsonAsync("/api/listings",
            new CreateListingRequest("Test Listing", "Bangalore", 100000m,
                ListingStatus.Active, [1, 2]));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task UpdateListing_AsAgent_Succeeds()
    {
        var client = await AuthenticatedClientAsync("Agent");
        var create = await client.PostAsJsonAsync("/api/listings",
            new CreateListingRequest("Original", "Chennai", 100000m,
                ListingStatus.Active, [1]));
        var created = await create.Content.ReadFromJsonAsync<ListingDetailDto>();
        Assert.NotNull(created);

        var response = await client.PutAsJsonAsync($"/api/listings/{created.Id}",
            new UpdateListingRequest("Updated", "Chennai", 110000m,
                ListingStatus.Active,
                created.RowVersion, [1]));
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task SearchListings_UsesFilters()
    {
        var client = _factory.CreateClient();
        var response = await client.GetAsync(
            "/api/listings?city=Bangalore&amenityIds=1&amenityIds=2&pageNumber=1&pageSize=10");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<PagedResult<ListingDto>>();
        Assert.NotNull(body);
        Assert.All(body.Items, x => Assert.Equal("Bangalore", x.City));
        Assert.All(body.Items, x =>
            Assert.Contains(x.Amenities, a => a.Id == 1));
        Assert.All(body.Items, x =>
            Assert.Contains(x.Amenities, a => a.Id == 2));
    }

    [Fact]
    public async Task SubmitOffer_AsBuyer_Succeeds()
    {
        var agentClient = await AuthenticatedClientAsync("Agent");
        var create = await agentClient.PostAsJsonAsync("/api/listings",
            new CreateListingRequest($"Offer Listing-{Guid.NewGuid():N}",
                "Bangalore", 1000000m, ListingStatus.Active, [1]));
        var created = await create.Content.ReadFromJsonAsync<ListingDetailDto>();
        Assert.NotNull(created);

        var client = await AuthenticatedClientAsync("Buyer");
        var response = await client.PostAsJsonAsync($"/api/listings/{created.Id}/offers",
            new SubmitOfferRequest($"Buyer-{Guid.NewGuid():N}", 9300000m, "9876543210"));
        Assert.True(response.StatusCode == HttpStatusCode.Created,
            await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task AcceptOffer_AsAgent_Succeeds()
    {
        var client = await AuthenticatedClientAsync("Agent");
        var response = await client.PostAsync("/api/offers/1/accept", null);
        Assert.True(response.StatusCode is HttpStatusCode.NoContent or HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task Analytics_AsAgent_ReturnsSummary()
    {
        var client = await AuthenticatedClientAsync("Agent");
        var response = await client.GetAsync("/api/analytics/summary");
        Assert.True(response.StatusCode == HttpStatusCode.OK,
            await response.Content.ReadAsStringAsync());
        var body = await response.Content.ReadFromJsonAsync<List<AnalyticsSummaryDto>>();
        Assert.NotNull(body);
        Assert.Contains(body, x => x.City == "Bangalore");
    }

    private async Task<HttpClient> AuthenticatedClientAsync(string role)
    {
        var client = _factory.CreateClient();
        var credentials = role == "Agent"
            ? ("agent", "agent123")
            : ("buyer", "buyer123");
        var login = await client.PostAsJsonAsync("/api/auth/login",
            new LoginRequest(credentials.Item1, credentials.Item2, role));
        var response = await login.Content.ReadFromJsonAsync<LoginResponse>();
        Assert.NotNull(response);
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", response.Token);
        return client;
    }
}

public sealed class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseFile = Path.Combine(
        Path.GetTempPath(), $"real-estate-{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<RealEstateDbContext>>();
            services.RemoveAll<RealEstateDbContext>();
            services.AddDbContext<RealEstateDbContext>(options =>
                options.UseSqlite($"Data Source={_databaseFile}"));
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && File.Exists(_databaseFile))
        {
            SqliteConnection.ClearAllPools();
            File.Delete(_databaseFile);
        }
    }
}
