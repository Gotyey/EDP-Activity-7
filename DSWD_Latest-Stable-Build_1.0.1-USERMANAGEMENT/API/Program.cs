// =============================================================
// Program.cs — ASP.NET Core 8 Entry Point
// DSWD Information System
// =============================================================

using DswdApi.Data;

var builder = WebApplication.CreateBuilder(args);

// ── Services ───────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ── CORS — allow the frontend (index.html opened from disk) ────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost",
                "http://127.0.0.1",
                "null",             // file:// origin that browsers send for local files
                "http://localhost:3000",
                "http://localhost:5500",
                "http://localhost:5501"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// ── Database — configure connection string ──────────────────────
var connStr = builder.Configuration.GetConnectionString("Default")
              ?? "Server=localhost;Port=3306;Database=dswd_database;Uid=root;Pwd=;CharSet=utf8mb4;SslMode=None;";

DatabaseConnection.Configure(connStr);
await Initializer.InitializeDatabase(connStr);

// ── Build ───────────────────────────────────────────────────────
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.MapControllers();

// Default port matches db.js: http://localhost:5233
app.Run("http://localhost:5233");
