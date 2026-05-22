-- =============================================================
-- dswd_database.sql — Full Schema
-- DSWD Information System
-- =============================================================

CREATE DATABASE IF NOT EXISTS dswd_database
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE dswd_database;

-- ── Users Table ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(50)  UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    full_name   VARCHAR(100),
    email       VARCHAR(100),
    status      ENUM('Active','Inactive') DEFAULT 'Active',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Beneficiaries Table ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS beneficiaries (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    beneficiary_code  VARCHAR(30) UNIQUE NOT NULL,
    first_name        VARCHAR(80)  NOT NULL,
    last_name         VARCHAR(80)  NOT NULL,
    middle_name       VARCHAR(80),
    suffix            VARCHAR(10),
    date_of_birth     DATE,
    place_of_birth    VARCHAR(120),
    sex               ENUM('Male','Female','Prefer not to say'),
    civil_status      VARCHAR(30),
    mobile            VARCHAR(20),
    email             VARCHAR(100),
    barangay          VARCHAR(100),
    city              VARCHAR(100),
    province          VARCHAR(100),
    zip_code          VARCHAR(10),
    program_name      VARCHAR(100),
    assistance_type   VARCHAR(80)  DEFAULT 'General',
    remarks           TEXT,
    encoded_by        VARCHAR(50),
    encoded_at        DATETIME,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── Default Admin ─────────────────────────────────────────────
-- Login: Employee ID = admin / Password = admin123
INSERT IGNORE INTO users (employee_id, password, full_name, email, status)
VALUES ('admin', 'admin123', 'System Administrator', 'admin@dswd.gov.ph', 'Active');
