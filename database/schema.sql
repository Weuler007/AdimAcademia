CREATE DATABASE IF NOT EXISTS gymforceproject
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gymforceproject;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30),
  birth_date DATE,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  email_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30),
  specialty VARCHAR(120) NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  email_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS modalities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  weekly_schedule VARCHAR(160),
  max_students INT NOT NULL DEFAULT 30,
  teacher_id INT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_modalities_teacher
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  modality_id INT NOT NULL,
  status ENUM('active', 'paused', 'cancelled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_modality (student_id, modality_id),
  CONSTRAINT fk_enrollments_student
    FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_modality
    FOREIGN KEY (modality_id) REFERENCES modalities(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS email_confirmations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  person_type ENUM('student', 'teacher') NOT NULL,
  person_id INT NOT NULL,
  email VARCHAR(160) NOT NULL,
  token CHAR(36) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  confirmed_at DATETIME,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO teachers (full_name, email, phone, specialty, email_confirmed)
VALUES
  ('Lia Torres', 'lia@gymforce.test', '(11) 90000-0001', 'Musculacao e hipertrofia', 1),
  ('Caio Mendes', 'caio@gymforce.test', '(11) 90000-0002', 'Funcional e mobilidade', 1)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO modalities (name, description, weekly_schedule, max_students, teacher_id)
SELECT 'Power Lift', 'Treino de forca com progressao monitorada.', 'Seg, Qua e Sex - 19h', 24, id
FROM teachers
WHERE email = 'lia@gymforce.test'
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO modalities (name, description, weekly_schedule, max_students, teacher_id)
SELECT 'HIIT Neon', 'Condicionamento de alta intensidade.', 'Ter e Qui - 07h', 18, id
FROM teachers
WHERE email = 'caio@gymforce.test'
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO modalities (name, description, weekly_schedule, max_students)
VALUES
  ('Musculacao', 'Treinos de forca, hipertrofia e condicionamento.', 'Seg a Sex - 06h as 22h', 40),
  ('Natacao', 'Aulas em piscina para condicionamento e tecnica.', 'Seg, Qua e Sex - 08h e 18h', 20),
  ('Jiu jitsu', 'Arte suave com fundamentos, defesa pessoal e sparring.', 'Ter e Qui - 19h', 24),
  ('Muay Thai', 'Treino de luta em pe com foco em tecnica e resistencia.', 'Seg, Qua e Sex - 20h', 24),
  ('Boxe', 'Tecnica de punhos, esquiva, footwork e condicionamento.', 'Ter e Qui - 20h', 22)
ON DUPLICATE KEY UPDATE description = VALUES(description);
