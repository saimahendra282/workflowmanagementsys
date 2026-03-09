-- Workflow Management System Database Schema
-- MySQL Database Setup

CREATE DATABASE IF NOT EXISTS workflow_management;
USE workflow_management;

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS workflow_logs;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

-- Create roles table
CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- Insert default roles
INSERT INTO roles (name) VALUES 
('ADMIN'),
('MANAGER'),
('EMPLOYEE');

-- Create users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    password VARCHAR(120) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    role_id BIGINT NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_modified_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Create tasks table
CREATE TABLE tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(1000),
    status VARCHAR(50) DEFAULT 'CREATED',
    priority VARCHAR(50) DEFAULT 'MEDIUM',
    deadline TIMESTAMP,
    created_by BIGINT NOT NULL,
    assigned_to BIGINT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_modified_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- Create workflow_logs table
CREATE TABLE workflow_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50),
    comments VARCHAR(500),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);
CREATE INDEX idx_workflow_logs_task ON workflow_logs(task_id);
CREATE INDEX idx_workflow_logs_user ON workflow_logs(user_id);
CREATE INDEX idx_workflow_logs_timestamp ON workflow_logs(timestamp);

-- Insert sample admin user (password: admin123)
INSERT INTO users (username, email, first_name, last_name, password, role_id) 
VALUES ('admin', 'admin@example.com', 'System', 'Administrator', 
        '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 1);

-- Insert sample manager user (password: manager123)
INSERT INTO users (username, email, first_name, last_name, password, role_id) 
VALUES ('manager', 'manager@example.com', 'John', 'Manager', 
        '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 2);

-- Insert sample employee user (password: employee123)
INSERT INTO users (username, email, first_name, last_name, password, role_id) 
VALUES ('employee', 'employee@example.com', 'Jane', 'Employee', 
        '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 3);

-- Insert sample tasks
INSERT INTO tasks (title, description, status, priority, deadline, created_by, assigned_to) VALUES
('Setup Development Environment', 'Configure development tools and environment', 'ASSIGNED', 'HIGH', DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 3),
('Create User Interface Mockups', 'Design wireframes and mockups for the application', 'CREATED', 'MEDIUM', DATE_ADD(NOW(), INTERVAL 5 DAY), 2, NULL),
('Database Schema Design', 'Design and implement database schema', 'IN_PROGRESS', 'HIGH', DATE_ADD(NOW(), INTERVAL 7 DAY), 1, 2),
('API Documentation', 'Create comprehensive API documentation', 'REVIEW', 'MEDIUM', DATE_ADD(NOW(), INTERVAL 2 DAY), 3, NULL);

-- Insert sample workflow logs
INSERT INTO workflow_logs (task_id, user_id, action_type, previous_status, new_status, comments) VALUES
(1, 2, 'CREATED', NULL, 'CREATED', 'Task created'),
(1, 2, 'ASSIGNED', 'CREATED', 'ASSIGNED', 'Task assigned to employee'),
(2, 2, 'CREATED', NULL, 'CREATED', 'Task created'),
(3, 1, 'CREATED', NULL, 'CREATED', 'Task created'),
(3, 1, 'STATUS_CHANGED', 'CREATED', 'IN_PROGRESS', 'Started working on database schema'),
(4, 3, 'CREATED', NULL, 'CREATED', 'Task created'),
(4, 3, 'STATUS_CHANGED', 'CREATED', 'REVIEW', 'Documentation completed, ready for review');