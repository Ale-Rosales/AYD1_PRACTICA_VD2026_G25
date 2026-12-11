CREATE DATABASE IF NOT EXISTS workhub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE workhub;
CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(130) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL, role ENUM('admin','member') NOT NULL DEFAULT 'member',
 admin_pin_hash VARCHAR(255) DEFAULT NULL,
 phone VARCHAR(30) NOT NULL DEFAULT '', organization VARCHAR(180) NOT NULL DEFAULT '',
 avatar_path VARCHAR(255) DEFAULT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS spaces (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(100) NOT NULL UNIQUE,
 kind ENUM('desk','meeting','training') NOT NULL,
 description TEXT NOT NULL, capacity INT UNSIGNED NOT NULL,
 location VARCHAR(180) NOT NULL,
 open_time TIME NOT NULL, close_time TIME NOT NULL,
 state ENUM('available','maintenance','inactive') NOT NULL DEFAULT 'available',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT chk_space_capacity CHECK (capacity > 0),
 CONSTRAINT chk_space_hours CHECK (open_time < close_time)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS reservations (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 space_id BIGINT UNSIGNED NOT NULL,
 start_at DATETIME NOT NULL, end_at DATETIME NOT NULL,
 status ENUM('pending_approval','pending_payment','confirmed','completed','cancelled','rejected') NOT NULL,
 reason VARCHAR(700) DEFAULT NULL,
 amount DECIMAL(10,2) NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_res_user FOREIGN KEY(user_id) REFERENCES users(id),
 CONSTRAINT fk_res_space FOREIGN KEY(space_id) REFERENCES spaces(id),
 CONSTRAINT chk_res_hours CHECK (start_at < end_at),
 INDEX idx_res_space (space_id,start_at,end_at,status),
 INDEX idx_res_member (user_id,start_at,end_at,status)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS payments (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 reservation_id BIGINT UNSIGNED NOT NULL UNIQUE,
 method ENUM('card','transfer') NOT NULL,
 reference VARCHAR(150) DEFAULT NULL, receipt_path VARCHAR(255) DEFAULT NULL,
 status ENUM('pending_review','approved','rejected','refunded') NOT NULL,
 amount DECIMAL(10,2) NOT NULL,
 confirmed_at DATETIME DEFAULT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_pay_res FOREIGN KEY(reservation_id) REFERENCES reservations(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS refunds (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 payment_id BIGINT UNSIGNED NOT NULL UNIQUE,
 amount DECIMAL(10,2) NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_refund_pay FOREIGN KEY(payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
