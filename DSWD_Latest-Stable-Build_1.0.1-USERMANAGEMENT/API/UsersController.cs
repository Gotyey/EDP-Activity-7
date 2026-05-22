// =============================================================
// UsersController.cs — User Management Endpoints
// GET    /api/users?search=
// GET    /api/users/{id}
// POST   /api/users
// PUT    /api/users/{id}
// PUT    /api/users/{id}/status
// DELETE /api/users/{id}
// DSWD Information System
// =============================================================

using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using DswdApi.Data;
using DswdApi.Models;

namespace DswdApi.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase
{
    // ── GET /api/users?search= ───────────────────────────────
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search = "")
    {
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "SELECT id, employee_id, full_name, email, status " +
                "FROM users " +
                "WHERE (@search = '' OR " +
                "       employee_id LIKE @like OR " +
                "       full_name   LIKE @like OR " +
                "       email       LIKE @like) " +
                "ORDER BY full_name ASC;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@search", search ?? "");
            cmd.Parameters.AddWithValue("@like",   $"%{search}%");

            var users = new List<User>();
            await using var reader = await cmd.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                users.Add(new User
                {
                    Id         = Convert.ToInt32(reader["id"]),
                    EmployeeId = reader["employee_id"].ToString()!,
                    FullName   = reader["full_name"].ToString()!,
                    Email      = reader["email"].ToString()!,
                    Status     = reader["status"].ToString()!
                });
            }

            return Ok(users);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── GET /api/users/{id} ──────────────────────────────────
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "SELECT id, employee_id, full_name, email, status " +
                "FROM users WHERE id = @id LIMIT 1;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);

            await using var reader = await cmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
                return NotFound(new { message = "User not found." });

            return Ok(new User
            {
                Id         = Convert.ToInt32(reader["id"]),
                EmployeeId = reader["employee_id"].ToString()!,
                FullName   = reader["full_name"].ToString()!,
                Email      = reader["email"].ToString()!,
                Status     = reader["status"].ToString()!
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── POST /api/users ──────────────────────────────────────
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UserCreateRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.EmployeeId) ||
            string.IsNullOrWhiteSpace(req.FullName)   ||
            string.IsNullOrWhiteSpace(req.Email)       ||
            string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { message = "EmployeeId, FullName, Email, and Password are required." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql =
                "INSERT INTO users (employee_id, password, full_name, email, status) " +
                "VALUES (@empId, @pwd, @name, @email, @status);";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@empId",  req.EmployeeId.Trim());
            cmd.Parameters.AddWithValue("@pwd",    req.Password);
            cmd.Parameters.AddWithValue("@name",   req.FullName.Trim());
            cmd.Parameters.AddWithValue("@email",  req.Email.Trim());
            cmd.Parameters.AddWithValue("@status", req.Status);

            await cmd.ExecuteNonQueryAsync();

            return Ok(new { message = "User created successfully." });
        }
        catch (MySqlException ex) when (ex.Number == 1062)
        {
            return Conflict(new { message = "Employee ID already exists." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── PUT /api/users/{id} ──────────────────────────────────
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UserUpdateRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.EmployeeId) ||
            string.IsNullOrWhiteSpace(req.FullName)   ||
            string.IsNullOrWhiteSpace(req.Email))
        {
            return BadRequest(new { message = "EmployeeId, FullName, and Email are required." });
        }

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            string sql;
            MySqlCommand cmd;

            if (!string.IsNullOrWhiteSpace(req.Password))
            {
                sql =
                    "UPDATE users " +
                    "SET employee_id = @empId, full_name = @name, email = @email, " +
                    "    password = @pwd, status = @status " +
                    "WHERE id = @id;";
                cmd = new MySqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@pwd", req.Password);
            }
            else
            {
                sql =
                    "UPDATE users " +
                    "SET employee_id = @empId, full_name = @name, email = @email, status = @status " +
                    "WHERE id = @id;";
                cmd = new MySqlCommand(sql, conn);
            }

            cmd.Parameters.AddWithValue("@empId",  req.EmployeeId.Trim());
            cmd.Parameters.AddWithValue("@name",   req.FullName.Trim());
            cmd.Parameters.AddWithValue("@email",  req.Email.Trim());
            cmd.Parameters.AddWithValue("@status", req.Status);
            cmd.Parameters.AddWithValue("@id",     id);

            int rows = await cmd.ExecuteNonQueryAsync();
            await cmd.DisposeAsync();

            if (rows == 0) return NotFound(new { message = "User not found." });

            return Ok(new { message = "User updated successfully." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── PUT /api/users/{id}/status ───────────────────────────
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UserStatusRequest req)
    {
        if (req.Status != "Active" && req.Status != "Inactive")
            return BadRequest(new { message = "Status must be 'Active' or 'Inactive'." });

        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql = "UPDATE users SET status = @status WHERE id = @id;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@status", req.Status);
            cmd.Parameters.AddWithValue("@id",     id);

            int rows = await cmd.ExecuteNonQueryAsync();
            if (rows == 0) return NotFound(new { message = "User not found." });

            return Ok(new { message = $"User status set to {req.Status}." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }

    // ── DELETE /api/users/{id} ───────────────────────────────
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await using var conn = await DatabaseConnection.GetConnectionAsync();

            const string sql = "DELETE FROM users WHERE id = @id;";

            await using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);

            int rows = await cmd.ExecuteNonQueryAsync();
            if (rows == 0) return NotFound(new { message = "User not found." });

            return Ok(new { message = "User deleted." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Server error.", detail = ex.Message });
        }
    }
}
