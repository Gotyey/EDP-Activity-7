// =============================================================
// BeneficiaryController.cs — Beneficiary Endpoints
// POST /api/beneficiary/register
// GET  /api/beneficiary?search=
// DSWD Information System
// =============================================================

using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using DswdApi.Data;
using DswdApi.Models;

namespace DswdApi.Controllers;

[ApiController]
[Route("api/beneficiary")]
public class BeneficiaryController : ControllerBase
{
    // ── POST /api/beneficiary/register ───────────────────────
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] BeneficiaryRegisterRequest req)
    {
        var b = req.Beneficiary;

        if (string.IsNullOrWhiteSpace(b.FirstName)  ||
            string.IsNullOrWhiteSpace(b.LastName)    ||
            string.IsNullOrWhiteSpace(b.DateOfBirth) ||
            string.IsNullOrWhiteSpace(b.Sex)         ||
            string.IsNullOrWhiteSpace(req.ProgramName))
        {
            return BadRequest(new { message = "Required fields are missing." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql = @"
                INSERT INTO beneficiaries
                    (beneficiary_code, first_name, last_name, middle_name, suffix,
                     date_of_birth, place_of_birth, sex, civil_status,
                     mobile, email, barangay, city, province, zip_code,
                     program_name, assistance_type, remarks, encoded_by, encoded_at)
                VALUES
                    (@code, @fn, @ln, @mn, @sfx,
                     @dob, @pob, @sex, @civil,
                     @mobile, @email, @brgy, @city, @prov, @zip,
                     @prog, @asst, @rmk, @encBy, @encAt);";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@code",  b.BeneficiaryCode);
            cmd.Parameters.AddWithValue("@fn",    b.FirstName.Trim());
            cmd.Parameters.AddWithValue("@ln",    b.LastName.Trim());
            cmd.Parameters.AddWithValue("@mn",    b.MiddleName ?? "");
            cmd.Parameters.AddWithValue("@sfx",   b.Suffix ?? "");
            cmd.Parameters.AddWithValue("@dob",   b.DateOfBirth);
            cmd.Parameters.AddWithValue("@pob",   b.PlaceOfBirth ?? "");
            cmd.Parameters.AddWithValue("@sex",   b.Sex);
            cmd.Parameters.AddWithValue("@civil", b.CivilStatus ?? "");
            cmd.Parameters.AddWithValue("@mobile",b.Mobile ?? "");
            cmd.Parameters.AddWithValue("@email", b.Email ?? "");
            cmd.Parameters.AddWithValue("@brgy",  b.Barangay ?? "");
            cmd.Parameters.AddWithValue("@city",  b.City ?? "");
            cmd.Parameters.AddWithValue("@prov",  b.Province ?? "");
            cmd.Parameters.AddWithValue("@zip",   b.ZipCode ?? "");
            cmd.Parameters.AddWithValue("@prog",  req.ProgramName);
            cmd.Parameters.AddWithValue("@asst",  req.AssistanceType);
            cmd.Parameters.AddWithValue("@rmk",   b.Remarks ?? "");
            cmd.Parameters.AddWithValue("@encBy", req.EncodedBy);
            cmd.Parameters.AddWithValue("@encAt", req.EncodedAt);

            await cmd.ExecuteNonQueryAsync();

            return Ok(new { message = "Beneficiary registered successfully.", code = b.BeneficiaryCode });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── GET /api/beneficiary?search= ─────────────────────────
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search = "")
    {
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql = @"
                SELECT id, beneficiary_code, first_name, last_name,
                       sex, program_name, city, province
                FROM beneficiaries
                WHERE (@search = '' OR
                       beneficiary_code LIKE @like OR
                       first_name       LIKE @like OR
                       last_name        LIKE @like OR
                       program_name     LIKE @like)
                ORDER BY last_name, first_name
                LIMIT 200;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@search", search ?? "");
            cmd.Parameters.AddWithValue("@like",   $"%{search}%");

            var list = new List<object>();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    id              = Convert.ToInt32(reader["id"]),
                    beneficiaryCode = reader["beneficiary_code"].ToString(),
                    firstName       = reader["first_name"].ToString(),
                    lastName        = reader["last_name"].ToString(),
                    sex             = reader["sex"].ToString(),
                    programName     = reader["program_name"].ToString(),
                    city            = reader["city"] == DBNull.Value ? "" : reader["city"].ToString(),
                    province        = reader["province"] == DBNull.Value ? "" : reader["province"].ToString()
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
