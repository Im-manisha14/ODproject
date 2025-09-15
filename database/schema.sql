-- OD Management System Database Schema
-- PostgreSQL Database Setup

-- Create database (run this command separately in PostgreSQL)
-- CREATE DATABASE od_management;

-- Connect to the database and run the following:

-- Enable UUID extension (optional, for future use)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User roles enum
CREATE TYPE user_roles AS ENUM ('student', 'faculty', 'hod', 'admin');

-- Event types enum
CREATE TYPE event_types AS ENUM ('intra_college', 'inter_college');

-- OD request status enum
CREATE TYPE od_status AS ENUM ('pending', 'approved', 'rejected');

-- Proof types enum
CREATE TYPE proof_types AS ENUM ('attendance_proof', 'certificate');

-- Validation status enum
CREATE TYPE validation_status AS ENUM ('pending', 'validated', 'failed');

-- Notification types enum
CREATE TYPE notification_types AS ENUM (
    'od_submitted', 
    'od_approved', 
    'od_rejected', 
    'proof_reminder', 
    'proof_submitted', 
    'certificate_reminder'
);

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_roles NOT NULL,
    
    -- Student-specific fields
    roll_number VARCHAR(20) UNIQUE,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    year INTEGER,
    
    -- Faculty-specific fields
    employee_id VARCHAR(20) UNIQUE,
    designation VARCHAR(100),
    
    -- Common fields
    phone VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_student_fields CHECK (
        (role = 'student' AND roll_number IS NOT NULL) OR 
        (role != 'student' AND roll_number IS NULL)
    ),
    CONSTRAINT chk_faculty_fields CHECK (
        (role IN ('faculty', 'hod', 'admin') AND employee_id IS NOT NULL) OR 
        (role = 'student' AND employee_id IS NULL)
    )
);

-- OD requests table
CREATE TABLE od_requests (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Event details
    event_name VARCHAR(200) NOT NULL,
    event_start_date DATE NOT NULL,
    event_end_date DATE NOT NULL,
    event_type event_types NOT NULL,
    
    -- Organizer details
    college_name VARCHAR(200), -- For intra-college events
    host_institution VARCHAR(200), -- For inter-college events
    
    -- OD Application file
    od_file_path VARCHAR(500) NOT NULL,
    od_file_name VARCHAR(200) NOT NULL,
    
    -- Status and approval
    status od_status DEFAULT 'pending',
    approved_by INTEGER REFERENCES users(id),
    approval_date TIMESTAMP,
    comments TEXT,
    
    -- Proof submission status
    proof_submitted BOOLEAN DEFAULT FALSE,
    certificate_submitted BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_event_dates CHECK (event_end_date >= event_start_date),
    CONSTRAINT chk_organizer_info CHECK (
        (event_type = 'intra_college' AND college_name IS NOT NULL) OR
        (event_type = 'inter_college' AND host_institution IS NOT NULL)
    )
);

-- Proofs table
CREATE TABLE proofs (
    id SERIAL PRIMARY KEY,
    od_request_id INTEGER NOT NULL REFERENCES od_requests(id) ON DELETE CASCADE,
    
    -- Proof details
    proof_type proof_types NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_size INTEGER NOT NULL,
    file_type VARCHAR(10) NOT NULL, -- jpg, png, pdf
    
    -- OCR extracted text (for validation)
    extracted_text TEXT,
    validation_status validation_status DEFAULT 'pending',
    validation_score DECIMAL(3,2), -- 0.00 to 1.00
    
    -- Validation details
    extracted_name VARCHAR(200),
    extracted_event VARCHAR(200),
    extracted_date VARCHAR(50),
    extracted_college VARCHAR(200),
    
    -- Timestamps
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    validated_at TIMESTAMP,
    
    -- Unique constraint to prevent duplicate proofs
    UNIQUE(od_request_id, proof_type)
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    od_request_id INTEGER REFERENCES od_requests(id) ON DELETE SET NULL,
    
    -- Notification details
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    notification_type notification_types NOT NULL,
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_sent BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP,
    sent_at TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_roll_number ON users(roll_number);
CREATE INDEX idx_users_employee_id ON users(employee_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_department ON users(department);

CREATE INDEX idx_od_requests_student_id ON od_requests(student_id);
CREATE INDEX idx_od_requests_status ON od_requests(status);
CREATE INDEX idx_od_requests_event_dates ON od_requests(event_start_date, event_end_date);
CREATE INDEX idx_od_requests_created_at ON od_requests(created_at);
CREATE INDEX idx_od_requests_approved_by ON od_requests(approved_by);

CREATE INDEX idx_proofs_od_request_id ON proofs(od_request_id);
CREATE INDEX idx_proofs_validation_status ON proofs(validation_status);
CREATE INDEX idx_proofs_uploaded_at ON proofs(uploaded_at);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
CREATE INDEX idx_notifications_od_request_id ON notifications(od_request_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_od_requests_updated_at BEFORE UPDATE ON od_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample admin user (password: admin123)
-- You should change this password in production
INSERT INTO users (email, password_hash, role, name, employee_id, designation, department) 
VALUES (
    'admin@college.edu', 
    'scrypt:32768:8:1$SomeRandomSalt$hashedpassword', -- This should be properly hashed
    'admin', 
    'System Administrator', 
    'ADMIN001', 
    'System Administrator', 
    'IT'
);

-- Sample departments (you can modify these based on your college)
-- These will be populated when students register
-- Common departments: CSE, ECE, ME, CE, IT, EEE, etc.