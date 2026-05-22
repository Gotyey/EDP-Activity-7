// =============================================================
// db.js — Database / API Connection Configuration
// DSWD Information System
//
// This file mirrors the public class pattern used in your
// C# backend (DatabaseConnection.cs). All API calls go
// through API_BASE so you only change it in one place.
// =============================================================

/**
 * Public Database / API Config Class
 * Change API_BASE to match your C# .NET backend port.
 *
 * C# equivalent (DatabaseConnection.cs):
 * ---------------------------------------------------------
 * public class DatabaseConnection
 * {
 *     public static readonly string ConnectionString =
 *         "Server=localhost;Database=dswd_database;" +
 *         "User=root;Password=;";
 *
 *     public static MySqlConnection GetConnection()
 *     {
 *         return new MySqlConnection(ConnectionString);
 *     }
 * }
 * ---------------------------------------------------------
 */
class DatabaseConnection {
    // ── API Base URL ──────────────────────────────────────
    // Change this to match your running C# backend port.
    static API_BASE = 'http://localhost:5233/api';

    /**
     * Generic fetch wrapper — returns parsed JSON or throws.
     * @param {string} endpoint  e.g. '/auth/login'
     * @param {object} options   fetch options (method, body, headers)
     * @returns {Promise<any>}
     */
    static async request(endpoint, options = {}) {
        const url = `${DatabaseConnection.API_BASE}${endpoint}`;
        const defaults = {
            headers: { 'Content-Type': 'application/json' }
        };
        const config = { ...defaults, ...options,
            headers: { ...defaults.headers, ...(options.headers || {}) }
        };
        const response = await fetch(url, config);
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, data };
    }

    /** GET helper */
    static get(endpoint) {
        return DatabaseConnection.request(endpoint, { method: 'GET' });
    }

    /** POST helper */
    static post(endpoint, body) {
        return DatabaseConnection.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    }

    /** PUT helper */
    static put(endpoint, body) {
        return DatabaseConnection.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }

    /** DELETE helper */
    static delete(endpoint) {
        return DatabaseConnection.request(endpoint, { method: 'DELETE' });
    }
}

// Export for use by other modules
window.DB = DatabaseConnection;
