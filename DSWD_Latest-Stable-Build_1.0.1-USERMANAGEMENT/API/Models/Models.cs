// =============================================================
// Models.cs — Data Models
// DSWD Information System
// =============================================================

namespace DswdApi.Models;

// ── User ──────────────────────────────────────────────────────
public class User
{
    public int    Id         { get; set; }
    public string EmployeeId { get; set; } = string.Empty;
    public string FullName   { get; set; } = string.Empty;
    public string Email      { get; set; } = string.Empty;
    public string Status     { get; set; } = "Active";
    // Password intentionally omitted (never sent to client)
}

public class UserCreateRequest
{
    public string EmployeeId       { get; set; } = string.Empty;
    public string FullName         { get; set; } = string.Empty;
    public string Email            { get; set; } = string.Empty;
    public string Password         { get; set; } = string.Empty;
    public string Status           { get; set; } = "Active";
    public string SecurityQuestion { get; set; } = string.Empty;
    public string SecurityAnswer   { get; set; } = string.Empty;
}

public class UserUpdateRequest
{
    public string  EmployeeId       { get; set; } = string.Empty;
    public string  FullName         { get; set; } = string.Empty;
    public string  Email            { get; set; } = string.Empty;
    public string? Password         { get; set; }   // null = keep existing
    public string  Status           { get; set; } = "Active";
    public string? SecurityQuestion { get; set; }
    public string? SecurityAnswer   { get; set; }
}

public class UserStatusRequest
{
    public string Status { get; set; } = "Active";
}

// ── Auth ──────────────────────────────────────────────────────
public class LoginRequest
{
    public string EmployeeId { get; set; } = string.Empty;
    public string Password   { get; set; } = string.Empty;
}

public class LoginResponse
{
    public bool   Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public User?  User    { get; set; }
}

// ── Password Recovery ─────────────────────────────────────────
public class RecoveryQuestionRequest
{
    public string EmployeeId { get; set; } = string.Empty;
}

public class RecoveryVerifyRequest
{
    public string EmployeeId { get; set; } = string.Empty;
    public string Answer     { get; set; } = string.Empty;
}

public class RecoveryResetRequest
{
    public string ResetToken   { get; set; } = string.Empty;
    public string NewPassword  { get; set; } = string.Empty;
}

// ── Beneficiary ───────────────────────────────────────────────
public class BeneficiaryInfo
{
    public string BeneficiaryCode { get; set; } = string.Empty;
    public string FirstName       { get; set; } = string.Empty;
    public string LastName        { get; set; } = string.Empty;
    public string MiddleName      { get; set; } = string.Empty;
    public string Suffix          { get; set; } = string.Empty;
    public string DateOfBirth     { get; set; } = string.Empty;
    public string PlaceOfBirth    { get; set; } = string.Empty;
    public string Sex             { get; set; } = string.Empty;
    public string CivilStatus     { get; set; } = string.Empty;
    public string Mobile          { get; set; } = string.Empty;
    public string Email           { get; set; } = string.Empty;
    public string Barangay        { get; set; } = string.Empty;
    public string City            { get; set; } = string.Empty;
    public string Province        { get; set; } = string.Empty;
    public string ZipCode         { get; set; } = string.Empty;
    public string Remarks         { get; set; } = string.Empty;
}

public class BeneficiaryRegisterRequest
{
    public BeneficiaryInfo Beneficiary    { get; set; } = new();
    public string          ProgramName    { get; set; } = string.Empty;
    public string          AssistanceType { get; set; } = "General";
    public string          EncodedBy      { get; set; } = string.Empty;
    public DateTime        EncodedAt      { get; set; } = DateTime.UtcNow;
}
// ── Assistance Distribution ──────────────────────────────
public class AssistanceDistribution
{
    public int      Id             { get; set; }
    public int      BeneficiaryId  { get; set; }
    public string   BeneficiaryName{ get; set; } = string.Empty;
    public decimal  Amount         { get; set; }
    public string   AssistanceDate { get; set; } = string.Empty;
    public int      DistributedBy  { get; set; }
    public string   DistributorName{ get; set; } = string.Empty;
    public string   Remarks        { get; set; } = string.Empty;
}

public class AssistanceRequest
{
    public int     BeneficiaryId  { get; set; }
    public decimal Amount         { get; set; }
    public string  AssistanceDate { get; set; } = string.Empty;
    public int     DistributedBy  { get; set; }
    public string  Remarks        { get; set; } = string.Empty;
}

// ── Inventory ──────────────────────────────────────────────
public class InventoryItem
{
    public int    Id           { get; set; }
    public string ItemName     { get; set; } = string.Empty;
    public int    Quantity     { get; set; }
    public string Unit         { get; set; } = string.Empty;
    public string ReceivedDate { get; set; } = string.Empty;
    public int    RecordedBy   { get; set; }
    public string RecorderName { get; set; } = string.Empty;
}

public class InventoryRequest
{
    public string ItemName     { get; set; } = string.Empty;
    public int    Quantity     { get; set; }
    public string Unit         { get; set; } = string.Empty;
    public string ReceivedDate { get; set; } = string.Empty;
    public int    RecordedBy   { get; set; }
}

// ── Reports ────────────────────────────────────────────────
public class ReportFilter
{
    public string ReportType { get; set; } = "Beneficiary";
    public string DateFrom   { get; set; } = string.Empty;
    public string DateTo     { get; set; } = string.Empty;
    public string Program    { get; set; } = "All";
    public string Status     { get; set; } = "All";
    public string GeneratedBy{ get; set; } = "System Admin";
}
