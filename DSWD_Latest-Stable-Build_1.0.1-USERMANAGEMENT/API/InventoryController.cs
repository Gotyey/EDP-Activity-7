using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using DswdApi.Data;
using DswdApi.Models;

namespace DswdApi.Controllers;

[ApiController]
[Route("api/inventory")]
public class InventoryController : ControllerBase
{
    [HttpPost("add")]
    public async Task<IActionResult> Add([FromBody] InventoryRequest req)
    {
        Console.WriteLine($">>> Received Inventory Add Request for Item: {req.ItemName}");
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();
            const string sql = @"
                INSERT INTO inventory (item_name, quantity, unit, received_date, recorded_by)
                VALUES (@name, @qty, @unit, @date, @rby);";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@name", req.ItemName);
            cmd.Parameters.AddWithValue("@qty", req.Quantity);
            cmd.Parameters.AddWithValue("@unit", req.Unit);
            cmd.Parameters.AddWithValue("@date", req.ReceivedDate);
            cmd.Parameters.AddWithValue("@rby", req.RecordedBy);

            await cmd.ExecuteNonQueryAsync();
            return Ok(new { message = "Inventory item added successfully." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();
            const string sql = @"
                SELECT i.*, u.full_name as recorder_name
                FROM inventory i
                JOIN users u ON i.recorded_by = u.id
                ORDER BY i.received_date DESC;";

            await using var cmd = new MySqlCommand(sql, conn);
            var list = new List<InventoryItem>();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                list.Add(new InventoryItem
                {
                    Id = Convert.ToInt32(reader["id"]),
                    ItemName = reader["item_name"].ToString() ?? "",
                    Quantity = Convert.ToInt32(reader["quantity"]),
                    Unit = reader["unit"].ToString() ?? "",
                    ReceivedDate = Convert.ToDateTime(reader["received_date"]).ToString("yyyy-MM-dd"),
                    RecordedBy = Convert.ToInt32(reader["recorded_by"]),
                    RecorderName = reader["recorder_name"].ToString() ?? ""
                });
            }
            return Ok(list);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }
}
