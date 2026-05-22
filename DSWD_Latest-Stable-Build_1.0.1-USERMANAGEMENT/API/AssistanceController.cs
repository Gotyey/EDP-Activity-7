using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using DswdApi.Data;
using DswdApi.Models;

namespace DswdApi.Controllers;

[ApiController]
[Route("api/assistance")]
public class AssistanceController : ControllerBase
{
    [HttpPost("record")]
    public async Task<IActionResult> Record([FromBody] AssistanceRequest req)
    {
        Console.WriteLine($">>> Received Assistance Record Request for Beneficiary ID: {req.BeneficiaryId}");
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();
            const string sql = @"
                INSERT INTO assistance_distribution 
                (beneficiary_id, amount, assistance_date, distributed_by, remarks)
                VALUES (@bid, @amt, @date, @dby, @rmk);";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@bid", req.BeneficiaryId);
            cmd.Parameters.AddWithValue("@amt", req.Amount);
            cmd.Parameters.AddWithValue("@date", req.AssistanceDate);
            cmd.Parameters.AddWithValue("@dby", req.DistributedBy);
            cmd.Parameters.AddWithValue("@rmk", req.Remarks ?? "");

            await cmd.ExecuteNonQueryAsync();
            return Ok(new { message = "Assistance recorded successfully." });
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
                SELECT ad.*, b.first_name, b.last_name, u.full_name as distributor_name
                FROM assistance_distribution ad
                JOIN beneficiaries b ON ad.beneficiary_id = b.id
                JOIN users u ON ad.distributed_by = u.id
                ORDER BY ad.assistance_date DESC;";

            await using var cmd = new MySqlCommand(sql, conn);
            var list = new List<AssistanceDistribution>();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                list.Add(new AssistanceDistribution
                {
                    Id = Convert.ToInt32(reader["id"]),
                    BeneficiaryId = Convert.ToInt32(reader["beneficiary_id"]),
                    BeneficiaryName = $"{reader["first_name"]} {reader["last_name"]}",
                    Amount = Convert.ToDecimal(reader["amount"]),
                    AssistanceDate = Convert.ToDateTime(reader["assistance_date"]).ToString("yyyy-MM-dd"),
                    DistributedBy = Convert.ToInt32(reader["distributed_by"]),
                    DistributorName = reader["distributor_name"].ToString() ?? "",
                    Remarks = reader["remarks"].ToString() ?? ""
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
