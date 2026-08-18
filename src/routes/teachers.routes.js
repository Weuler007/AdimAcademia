const express = require("express");
const pool = require("../config/database");
const apiError = require("../utils/apiError");
const { createEmailConfirmation } = require("../utils/emailConfirmation");
const { ensureMemberEmailIsAvailable } = require("../utils/memberEmail");
const { requireAdminPassword } = require("../middlewares/admin.middleware");

const router = express.Router();

// Lista professores em ordem de cadastro para preencher a tabela da pagina.
router.get("/", async (_req, res, next) => {
  try {
    const [teachers] = await pool.execute(
      `SELECT id, full_name, email, phone, specialty, status, email_confirmed, created_at
       FROM teachers
       ORDER BY created_at DESC`
    );

    res.json(teachers);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { full_name, email, phone, specialty } = req.body;

    if (!full_name || !email || !specialty) {
      throw apiError("Nome, email e especialidade sao obrigatorios");
    }

    const availableEmail = await ensureMemberEmailIsAvailable(email);

    const [result] = await pool.execute(
      `INSERT INTO teachers (full_name, email, phone, specialty)
       VALUES (:full_name, :email, :phone, :specialty)`,
      {
        full_name,
        email: availableEmail,
        phone: phone || null,
        specialty
      }
    );

    // Apos cadastrar, cria token e envia o link de confirmacao de email.
    await createEmailConfirmation({
      personType: "teacher",
      personId: result.insertId,
      email: availableEmail,
      name: full_name
    });

    res.status(201).json({
      id: result.insertId,
      message: "Professor cadastrado. Email de confirmacao enviado."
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
    const { full_name, email, phone, specialty, status } = req.body;

    const [result] = await pool.execute(
      `UPDATE teachers
       SET full_name = :full_name,
           email = :email,
           phone = :phone,
           specialty = :specialty,
           status = :status
       WHERE id = :id`,
      {
        id: req.params.id,
        full_name,
        email,
        phone: phone || null,
        specialty,
        status: status || "active"
      }
    );

    if (!result.affectedRows) throw apiError("Professor nao encontrado", 404);
    res.json({ message: "Professor atualizado" });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM teachers WHERE id = :id", {
      id: req.params.id
    });

    if (!result.affectedRows) throw apiError("Professor nao encontrado", 404);
    res.json({ message: "Professor removido" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
