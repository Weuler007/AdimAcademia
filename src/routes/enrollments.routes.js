const express = require("express");
const pool = require("../config/database");
const apiError = require("../utils/apiError");
const { requireAdminPassword } = require("../middlewares/admin.middleware");

const router = express.Router();

// Lista matriculas ja unindo aluno e modalidade para facilitar a tela.
router.get("/", async (_req, res, next) => {
  try {
    const [enrollments] = await pool.execute(
      `SELECT e.id, e.student_id, s.full_name AS student_name,
              e.modality_id, m.name AS modality_name, e.status, e.created_at
       FROM enrollments e
       INNER JOIN students s ON s.id = e.student_id
       INNER JOIN modalities m ON m.id = e.modality_id
       ORDER BY e.created_at DESC`
    );

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { student_id, modality_id } = req.body;

    if (!student_id || !modality_id) {
      throw apiError("Aluno e modalidade sao obrigatorios");
    }

    const [result] = await pool.execute(
      `INSERT INTO enrollments (student_id, modality_id)
       VALUES (:student_id, :modality_id)`,
      { student_id, modality_id }
    );

    res.status(201).json({ id: result.insertId, message: "Matricula cadastrada" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      next(apiError("Este aluno ja esta matriculado nessa modalidade", 409));
      return;
    }

    next(error);
  }
});

router.patch("/:id/status", requireAdminPassword, async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["active", "paused", "cancelled"].includes(status)) {
      throw apiError("Status invalido");
    }

    const [result] = await pool.execute(
      "UPDATE enrollments SET status = :status WHERE id = :id",
      { id: req.params.id, status }
    );

    if (!result.affectedRows) throw apiError("Matricula nao encontrada", 404);
    res.json({ message: "Status da matricula atualizado" });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM enrollments WHERE id = :id", {
      id: req.params.id
    });

    if (!result.affectedRows) throw apiError("Matricula nao encontrada", 404);
    res.json({ message: "Matricula removida" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
