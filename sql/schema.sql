-- NewPart API — MySQL 8.0 University ERP Schema
-- Production DDL for Users, Departments, Students, Achievements, Activities, and Token Revocation

CREATE DATABASE IF NOT EXISTS newpart_erp
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE newpart_erp;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'faculty', 'registrar') NOT NULL DEFAULT 'faculty',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS departments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  department_name VARCHAR(120) NOT NULL,
  hod_name VARCHAR(120) NOT NULL,
  building VARCHAR(120) NOT NULL DEFAULT 'Academic Block A',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_name (department_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id VARCHAR(32) NOT NULL,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  department VARCHAR(120) NOT NULL,
  course VARCHAR(140) NOT NULL,
  year TINYINT UNSIGNED NOT NULL,
  attendance DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  gpa DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  status ENUM('active', 'probation', 'graduated', 'on_leave') NOT NULL DEFAULT 'active',
  profile_image VARCHAR(512) NULL,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_student_id (student_id),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department (department),
  KEY idx_students_status (status),
  KEY idx_students_deleted_at (deleted_at),
  KEY idx_students_gpa (gpa),
  KEY idx_students_attendance (attendance),
  CONSTRAINT fk_students_department
    FOREIGN KEY (department) REFERENCES departments (department_name)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS achievements (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id VARCHAR(32) NOT NULL,
  achievement_name VARCHAR(180) NOT NULL,
  badge_type ENUM('Top Performer', 'Perfect Attendance', 'Fast Learner', 'Innovation Champion', 'Placement Ready', 'Coding Expert') NOT NULL,
  awarded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_achievements_student_id (student_id),
  KEY idx_achievements_badge_type (badge_type),
  CONSTRAINT fk_achievements_student
    FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id VARCHAR(32) NULL,
  action VARCHAR(255) NOT NULL,
  action_type ENUM('CREATION', 'UPDATE', 'DELETION', 'RESTORATION', 'ACHIEVEMENT', 'AUTH') NOT NULL DEFAULT 'UPDATE',
  actor_email VARCHAR(190) NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_activities_student_id (student_id),
  KEY idx_activities_action_type (action_type),
  KEY idx_activities_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS revoked_tokens (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  jti VARCHAR(96) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_revoked_jti (jti)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
