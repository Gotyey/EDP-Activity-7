using MySql.Data.MySqlClient;

namespace DswdApi.Data;

public static class Initializer
{
    public static async Task InitializeDatabase(string connectionString)
    {
        try
        {
            await using var conn = new MySqlConnection(connectionString);
            await conn.OpenAsync();

            const string sql = @"
                CREATE TABLE IF NOT EXISTS assistance_distribution (
                    id                INT AUTO_INCREMENT PRIMARY KEY,
                    beneficiary_id    INT NOT NULL,
                    amount            DECIMAL(10, 2) NOT NULL,
                    assistance_date   DATE NOT NULL,
                    distributed_by    INT NOT NULL,
                    remarks           TEXT,
                    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS inventory (
                    id                INT AUTO_INCREMENT PRIMARY KEY,
                    item_name         VARCHAR(100) NOT NULL,
                    quantity          INT NOT NULL,
                    unit              VARCHAR(20),
                    received_date     DATE NOT NULL,
                    recorded_by       INT NOT NULL,
                    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
                );";

            await using var cmd = new MySqlCommand(sql, conn);
            await cmd.ExecuteNonQueryAsync();
            Console.WriteLine(">>> Database tables verified/created.");
        }
        catch (Exception ex)
        {
            Console.WriteLine(">>> Database Initialization Error: " + ex.Message);
        }
    }
}
