// =============================================================
// AuthController.cs — Authentication Endpoints
// POST /api/auth/login
// POST /api/auth/recovery/question   ← Step 1: fetch the clue
// POST /api/auth/recovery/verify     ← Step 2: check the answer
// POST /api/auth/recovery/reset      ← Step 3: save new password
// DSWD Information System
// =============================================================

using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using DswdApi.Data;
using DswdApi.Models;

namespace DswdApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    // ── POST /api/auth/login ─────────────────────────────────
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.EmployeeId) ||
            string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { message = "Employee ID and password are required." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "SELECT id, employee_id, password, full_name, email, status " +
                "FROM users WHERE employee_id = @empId LIMIT 1;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@empId", req.EmployeeId.Trim());

            await using var reader = await cmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
                return Unauthorized(new { message = "Invalid Employee ID or password." });

            var storedPassword = reader["password"].ToString();
            var status         = reader["status"].ToString();

            bool passwordOk = req.Password == storedPassword;

            if (!passwordOk)
                return Unauthorized(new { message = "Invalid Employee ID or password." });

            if (status != "Active")
                return Unauthorized(new { message = "Your account is inactive. Contact your administrator." });

            var user = new User
            {
                Id         = Convert.ToInt32(reader["id"]),
                EmployeeId = reader["employee_id"].ToString()!,
                FullName   = reader["full_name"].ToString()!,
                Email      = reader["email"].ToString()!,
                Status     = status!
            };

            return Ok(new LoginResponse { Success = true, Message = "Login successful.", User = user });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── POST /api/auth/recovery/question ─────────────────────
    // Body: { "employeeId": "admin" }
    // Returns the security question so the frontend can display it as the clue.
    [HttpPost("recovery/question")]
    public async Task<IActionResult> GetQuestion([FromBody] RecoveryQuestionRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.EmployeeId))
            return BadRequest(new { message = "Employee ID is required." });

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "SELECT security_question, status " +
                "FROM users WHERE employee_id = @empId LIMIT 1;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@empId", req.EmployeeId.Trim());

            await using var reader = await cmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
                return NotFound(new { message = "No account found with that Employee ID." });

            if (reader["status"].ToString() != "Active")
                return Unauthorized(new { message = "This account is inactive. Contact your administrator." });

            var question = reader["security_question"].ToString();

            if (string.IsNullOrWhiteSpace(question))
                return BadRequest(new { message = "No security question set for this account. Contact your administrator." });

            return Ok(new { question });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── POST /api/auth/recovery/verify ───────────────────────
    // Body: { "employeeId": "admin", "answer": "naga" }
    // Returns a short-lived reset token on success.
    [HttpPost("recovery/verify")]
    public async Task<IActionResult> VerifyAnswer([FromBody] RecoveryVerifyRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.EmployeeId) ||
            string.IsNullOrWhiteSpace(req.Answer))
        {
            return BadRequest(new { message = "Employee ID and answer are required." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "SELECT security_answer FROM users WHERE employee_id = @empId LIMIT 1;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@empId", req.EmployeeId.Trim());

            await using var reader = await cmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
                return NotFound(new { message = "Account not found." });

            var storedAnswer = reader["security_answer"].ToString() ?? "";

            // Case-insensitive, trimmed comparison
            bool correct = string.Equals(
                req.Answer.Trim(),
                storedAnswer.Trim(),
                StringComparison.OrdinalIgnoreCase
            );

            if (!correct)
                return Unauthorized(new { message = "Incorrect answer. Please try again." });

            // Issue a simple reset token (Employee ID + timestamp, base64-encoded)
            // For production, use a signed JWT or a DB-stored token with expiry.
            var raw   = $"{req.EmployeeId.Trim()}|{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";
            var token = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(raw));

            return Ok(new { message = "Answer verified.", resetToken = token });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── POST /api/auth/recovery/reset ────────────────────────
    // Body: { "resetToken": "...", "newPassword": "..." }
    // Validates token age (max 10 minutes), then saves the new password.
    [HttpPost("recovery/reset")]
    public async Task<IActionResult> ResetPassword([FromBody] RecoveryResetRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.ResetToken) ||
            string.IsNullOrWhiteSpace(req.NewPassword))
        {
            return BadRequest(new { message = "Reset token and new password are required." });
        }

        // Decode and validate token
        string employeeId;
        try
        {
            var raw   = System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(req.ResetToken));
            var parts = raw.Split('|');

            if (parts.Length != 2)
                return BadRequest(new { message = "Invalid reset token." });

            employeeId = parts[0];
            var issuedAt = DateTimeOffset.FromUnixTimeSeconds(long.Parse(parts[1]));

            // Token expires after 10 minutes
            if (DateTimeOffset.UtcNow - issuedAt > TimeSpan.FromMinutes(10))
                return BadRequest(new { message = "Reset link has expired. Please start over." });
        }
        catch
        {
            return BadRequest(new { message = "Invalid reset token." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "UPDATE users SET password = @pwd WHERE employee_id = @empId;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@pwd",   req.NewPassword);
            cmd.Parameters.AddWithValue("@empId", employeeId);

            int rows = await cmd.ExecuteNonQueryAsync();

            if (rows == 0)
                return NotFound(new { message = "Account not found." });

            return Ok(new { message = "Password changed successfully. You can now log in." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }
}
