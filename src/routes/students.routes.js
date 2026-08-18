const express = require("express");
const pool = require("../config/database");
const apiError = require("../utils/apiError");
const { createEmailConfirmation } = require("../utils/emailConfirmation");
const { ensureMemberEmailIsAvailable } = require("../utils/memberEmail");
const { requireAdminPassword } = require("../middlewares/admin.middleware");

const router = express.Router();

// Lista alunos em ordem de cadastro para preencher a tabela da pagina.
router.get("/", async (_req, res, next) => {
  try {
    const [students] = await pool.execute(
      `SELECT s.id, s.full_name, s.email, s.phone, s.birth_date, s.status,
              s.email_confirmed, s.created_at,
              GROUP_CONCAT(DISTINCT m.name ORDER BY m.name SEPARATOR ', ') AS modalities,
              GROUP_CONCAT(DISTINCT p.name ORDER BY p.name SEPARATOR ', ') AS plans
       FROM students s
       LEFT JOIN enrollments e ON e.student_id = s.id
       LEFT JOIN modalities m ON m.id = e.modality_id
       LEFT JOIN plans p ON p.id = e.plan_id
       GROUP BY s.id, s.full_name, s.email, s.phone, s.birth_date, s.status,
                s.email_confirmed, s.created_at
       ORDER BY s.created_at DESC`
    );

    res.json(students);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, phone, birth_date, status, email_confirmed, created_at
       FROM students
       WHERE id = :id`,
      { id: req.params.id }
    );

    if (!rows.length) throw apiError("Aluno nao encontrado", 404);
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { full_name, email, phone, birth_date } = req.body;

    if (!full_name || !email) {
      throw apiError("Nome completo e email sao obrigatorios");
    }

    const availableEmail = await ensureMemberEmailIsAvailable(email);

    const [result] = await pool.execute(
      `INSERT INTO students (full_name, email, phone, birth_date)
       VALUES (:full_name, :email, :phone, :birth_date)`,
      {
        full_name,
        email: availableEmail,
        phone: phone || null,
        birth_date: birth_date || null
      }
    );

    // Apos cadastrar, cria token e envia o link de confirmacao de email.
    await createEmailConfirmation({
      personType: "student",
      personId: result.insertId,
      email: availableEmail,
      name: full_name
    });

    res.status(201).json({
      id: result.insertId,
      message: "Aluno cadastrado. Email de confirmacao enviado."
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      next(apiError("Este email ja esta cadastrado", 409));
      return;
    }

    next(error);
  }
});

router.put("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const { full_name, email, phone, birth_date, status } = req.body;

    const [result] = await pool.execute(
      `UPDATE students
       SET full_name = :full_name,
           email = :email,
           phone = :phone,
           birth_date = :birth_date,
           status = :status
       WHERE id = :id`,
      {
        id: req.params.id,
        full_name,
        email,
        phone: phone || null,
        birth_date: birth_date || null,
        status: status || "active"
      }
    );

    if (!result.affectedRows) throw apiError("Aluno nao encontrado", 404);
    res.json({ message: "Aluno atualizado" });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM students WHERE id = :id", {
      id: req.params.id
    });

    if (!result.affectedRows) throw apiError("Aluno nao encontrado", 404);
    res.json({ message: "Aluno removido" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
