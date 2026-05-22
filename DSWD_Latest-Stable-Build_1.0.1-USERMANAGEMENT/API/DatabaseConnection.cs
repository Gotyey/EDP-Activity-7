// =============================================================
// DatabaseConnection.cs — MySQL Connection (Public Class)
// DSWD Information System
// Mirrors the pattern referenced in db.js (frontend).
// =============================================================

using MySql.Data.MySqlClient;

namespace DswdApi.Data;

/// <summary>
/// Public database connection class.
/// Provides a shared connection string and a factory method
/// that returns an open MySqlConnection.
/// </summary>
public class DatabaseConnection
{
    // ── Connection String ──────────────────────────────────────
    // Change Server / Database / Uid / Pwd to match your MySQL setup.
    // For production, load this from appsettings.json (see Program.cs).
    public static string ConnectionString { get; private set; } =
        "Server=localhost;" +
        "Port=3306;" +
        "Database=dswd_database;" +
        "Uid=root;" +
        "Pwd=;" +
        "CharSet=utf8mb4;" +
        "SslMode=None;";

    /// <summary>
    /// Configures the connection string from app settings.
    /// Called once at startup from Program.cs.
    /// </summary>
    public static void Configure(string connectionString)
    {
        ConnectionString = connectionString;
    }

    /// <summary>
    /// Returns a new, OPEN MySqlConnection.
    /// Caller is responsible for disposing (use inside a using block).
    /// </summary>
    public static MySqlConnection GetConnection()
    {
        var conn = new MySqlConnection(ConnectionString);
        conn.Open();
        return conn;
    }

    /// <summary>Async version of GetConnection.</summary>
    public static async Task<MySqlConnection> GetConnectionAsync()
    {
        var conn = new MySqlConnection(ConnectionString);
        await conn.OpenAsync();
        return conn;
    }
}
