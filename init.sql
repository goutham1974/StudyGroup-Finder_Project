ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';
FLUSH PRIVILEGES;
CREATE DATABASE IF NOT EXISTS study_group CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE study_group;

-- ============================================
-- DEFAULT ADMIN USER SETUP
-- ============================================
-- Email: gvgr@gmail.com
-- Password: Gvgr@123
-- 
-- The password must be hashed with BCrypt (10 rounds) before inserting.
-- To generate the hash, run the backend application which will create the user
-- via API: POST /auth/register with these credentials, then promote to admin.
-- 
-- Or execute this INSERT with the proper BCrypt hash:
-- INSERT INTO users (name, email, password, role, created_at, updated_at) 
-- VALUES ('Admin', 'gvgr@gmail.com', '<bcrypt-hash-here>', 'ROLE_ADMIN', NOW(), NOW());
-- ============================================
