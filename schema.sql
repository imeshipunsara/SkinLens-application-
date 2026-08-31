-- =============================================================================
-- SkinLense_AI Database Schema (MySQL)
-- App Name: SkinLense_AI
-- Description: MySQL Database schema for storing user identities, AI skin disease
--              detections, human verifications, treatment plans, product matches,
--              and encrypted Admin authentication.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `skinlense_ai_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `skinlense_ai_db`;

-- -----------------------------------------------------------------------------
-- Table 1: admin_users
-- Stores encrypted admin authentication credentials for dashboard access
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
    `admin_id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(100) NOT NULL UNIQUE,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(255) DEFAULT 'System Administrator',
    `role` VARCHAR(50) DEFAULT 'SuperAdmin',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `last_login_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_admin_username` (`username`),
    INDEX `idx_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Table 2: user_identities
-- Identifies scan users by email (No password accounts required as per specification)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_identities` (
    `user_id` INT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `total_scans` INT DEFAULT 1,
    `first_seen_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `last_active_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_user_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Table 3: disease_detections
-- Stores complete diagnostic session history:
-- Vision Model (SkinLens 1.0) -> Human Verification -> Treatment Model -> Products Model
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `disease_detections` (
    `detection_id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `user_email` VARCHAR(255) NOT NULL,
    `original_image_path` VARCHAR(512) NOT NULL,
    `annotated_image_path` VARCHAR(512) DEFAULT NULL,
    `detected_category` VARCHAR(255) NOT NULL,
    `detected_confidence` DECIMAL(5, 2) NOT NULL,
    `verified_category` VARCHAR(255) NOT NULL,
    `affected_body_location` VARCHAR(255) NOT NULL,
    `severity_level` ENUM('Mild', 'Moderate', 'Severe') DEFAULT 'Moderate',
    `symptoms` TEXT DEFAULT NULL,
    `patient_age` INT DEFAULT 35,
    `predicted_subtype` VARCHAR(255) NOT NULL,
    `subtype_confidence` DECIMAL(5, 2) NOT NULL,
    `first_line_treatment` TEXT DEFAULT NULL,
    `prescribed_medicine` VARCHAR(255) DEFAULT NULL,
    `active_ingredients` TEXT DEFAULT NULL,
    `clinical_notes` TEXT DEFAULT NULL,
    `predicted_rx_status` VARCHAR(50) DEFAULT NULL,
    `matched_products_json` LONGTEXT DEFAULT NULL,
    `status` ENUM('Completed', 'Pending_Verification', 'Archived') DEFAULT 'Completed',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `user_identities`(`user_id`) ON DELETE CASCADE,
    INDEX `idx_detection_user` (`user_id`),
    INDEX `idx_verified_cat` (`verified_category`),
    INDEX `idx_body_location` (`affected_body_location`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- View: admin_detection_stats
-- Analytics view for Admin Dashboard
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_admin_detection_stats` AS
SELECT 
    COUNT(d.detection_id) AS total_detections,
    COUNT(DISTINCT d.user_id) AS total_users,
    AVG(d.detected_confidence) AS avg_vision_confidence,
    AVG(d.subtype_confidence) AS avg_treatment_confidence
FROM `disease_detections` d;

-- -----------------------------------------------------------------------------
-- Default Seed Data
-- -----------------------------------------------------------------------------

-- Seed Admin Account (Username: admin | Password: admin123)
INSERT INTO `admin_users` (`username`, `email`, `password_hash`, `full_name`, `role`) VALUES
('admin', 'admin@skinlense.ai', 'scrypt:32768:8:1$5IUNBLl76w1cajnw$062f2580e91feddf021fda6cb0161a46c6bfa7709b8500c0e1cc828c3e2dae91fad4190243cb0234ffc52e58ca3f77aec833ebd0f2b04555cc69955c438f627f', 'Chief Administrator', 'SuperAdmin')
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

-- Seed Users
INSERT INTO `user_identities` (`email`, `total_scans`) VALUES
('sarah.jenkins@example.com', 2),
('alex.mendoza@example.com', 1),
('david.kim@example.com', 3)
ON DUPLICATE KEY UPDATE `total_scans` = `total_scans` + 1;

-- Seed Detections
INSERT INTO `disease_detections` (
    `user_id`, `user_email`, `original_image_path`, `annotated_image_path`,
    `detected_category`, `detected_confidence`, `verified_category`,
    `affected_body_location`, `severity_level`, `symptoms`, `patient_age`,
    `predicted_subtype`, `subtype_confidence`, `first_line_treatment`,
    `prescribed_medicine`, `active_ingredients`, `clinical_notes`,
    `predicted_rx_status`, `matched_products_json`
) VALUES (
    1, 'sarah.jenkins@example.com', '/uploads/sample_eczema.jpg', '/uploads/detected_sample_eczema.jpg',
    'Eczema', 99.84, 'Eczema', 'Arm', 'Moderate', 'Dry itchy scaling skin patch', 34,
    'Stasis Dermatitis', 82.50, 'Compression Therapy & Venous Support',
    'Triamcinolone Acetonide 0.1% Cream', 'Triamcinolone Acetonide',
    'Prescribed topical corticosteroid with routine compression support.',
    'Prescription (Rx Required)',
    '[{"brand_name":"Kenalog-40 Cream","generic_name":"Triamcinolone Acetonide","approx_price_usd":45.69,"prescription_status":"Rx"}]'
);
