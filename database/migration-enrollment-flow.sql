USE gymforceproject;

CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  duration_days INT NOT NULL DEFAULT 30,
  description VARCHAR(180),
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO plans (name, price, duration_days, description)
VALUES
  ('Mensal', 129.90, 30, 'Acesso por 30 dias.'),
  ('Trimestral', 349.90, 90, 'Plano de 90 dias com valor reduzido.'),
  ('Semestral', 649.90, 180, 'Plano de 180 dias para alunos recorrentes.')
ON DUPLICATE KEY UPDATE price = VALUES(price), duration_days = VALUES(duration_days);

ALTER TABLE enrollments
  MODIFY status ENUM('pending_release', 'active', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending_release';

ALTER TABLE enrollments
  ADD COLUMN IF NOT EXISTS plan_id INT NULL AFTER modality_id,
  ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER plan_id,
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(60) NULL AFTER paid_amount,
  ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(120) NULL AFTER payment_method,
  ADD COLUMN IF NOT EXISTS approved_at DATETIME NULL AFTER status;

CREATE TABLE IF NOT EXISTS accounting_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enrollment_id INT NOT NULL,
  student_id INT NOT NULL,
  plan_id INT,
  amount DECIMAL(10,2) NOT NULL,
  entry_type ENUM('income') NOT NULL DEFAULT 'income',
  description VARCHAR(180) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_accounting_enrollment (enrollment_id),
  CONSTRAINT fk_accounting_enrollment
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_accounting_student
    FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE
);
