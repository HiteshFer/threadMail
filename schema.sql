CREATE DATABASE IF NOT EXISTS email_demo;
USE email_demo;

CREATE TABLE IF NOT EXISTS email_threads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  first_message_id VARCHAR(512) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customer_email (customer_email)
);