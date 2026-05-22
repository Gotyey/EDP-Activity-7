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
    id                INT AUTO_INCREMENT PRIMARY KEY,
    employee_id       VARCHAR(50)  UNIQUE NOT NULL,
    password          VARCHAR(255) NOT NULL,
    full_name         VARCHAR(100),
    email             VARCHAR(100),
    status            ENUM('Active','Inactive') DEFAULT 'Active',
    security_question VARCHAR(255),
    security_answer   VARCHAR(255),
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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
-- Security question pre-seeded so recovery works out of the box
INSERT IGNORE INTO users (employee_id, password, full_name, email, status, security_question, security_answer)
VALUES (
    'admin',
    'admin123',
    'System Administrator',
    'admin@dswd.gov.ph',
    'Active',
    'What is the name of the city where you were born?',
    'naga'
);

-- ── Add security columns to existing installs (safe to run again) ──
-- Run these if you already created the table without the new columns:
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS security_question VARCHAR(255) AFTER status;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS security_answer   VARCHAR(255) AFTER security_question;

-- ── Assistance Distribution Table ─────────────────────────────
CREATE TABLE IF NOT EXISTS assistance_distribution (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    beneficiary_id    INT NOT NULL,
    amount            DECIMAL(10, 2) NOT NULL,
    assistance_date   DATE NOT NULL,
    distributed_by    INT NOT NULL, -- User ID
    remarks           TEXT,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
    FOREIGN KEY (distributed_by) REFERENCES users(id)
);

-- ── Inventory Table ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    item_name         VARCHAR(100) NOT NULL,
    quantity          INT NOT NULL,
    unit              VARCHAR(20),
    received_date     DATE NOT NULL,
    recorded_by       INT NOT NULL, -- User ID
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recorded_by) REFERENCES users(id)
);
