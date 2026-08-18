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
              e.modality_id, m.name AS modality_name,
              e.plan_id, p.name AS plan_name, p.price AS plan_price,
              e.paid_amount, e.payment_method, e.payment_reference,
              e.status, e.approved_at, e.created_at
       FROM enrollments e
       INNER JOIN students s ON s.id = e.student_id
       INNER JOIN modalities m ON m.id = e.modality_id
       LEFT JOIN plans p ON p.id = e.plan_id
       ORDER BY e.created_at DESC`
    );

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { student_id, modality_id, plan_id, paid_amount, payment_method, payment_reference } = req.body;

    if (!student_id || !modality_id || !plan_id || !paid_amount) {
      throw apiError("Aluno, modalidade, plano e valor pago sao obrigatorios");
    }

    const [result] = await pool.execute(
      `INSERT INTO enrollments (student_id, modality_id, plan_id, paid_amount, payment_method, payment_reference)
       VALUES (:student_id, :modality_id, :plan_id, :paid_amount, :payment_method, :payment_reference)`,
      {
        student_id,
        modality_id,
        plan_id,
        paid_amount,
        payment_method: payment_method || null,
        payment_reference: payment_reference || null
      }
    );

    res.status(201).json({
      id: result.insertId,
      message: "Matricula enviada. Aguarde a liberacao administrativa."
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      next(apiError("Este aluno ja esta matriculado nessa modalidade", 409));
      return;
    }

    next(error);
  }
});

router.patch("/:id/status", requireAdminPassword, async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const { status } = req.body;

    if (!["pending_release", "active", "rejected", "cancelled"].includes(status)) {
      throw apiError("Status invalido");
    }

    await connection.beginTransaction();

    const [result] = await connection.execute(
      `UPDATE enrollments
       SET status = :status,
           approved_at = CASE WHEN :status = 'active' THEN NOW() ELSE approved_at END
       WHERE id = :id`,
      { id: req.params.id, status }
    );

    if (!result.affectedRows) throw apiError("Matricula nao encontrada", 404);

    if (status === "active") {
      const [rows] = await connection.execute(
        `SELECT e.id, e.student_id, e.plan_id, e.paid_amount, s.full_name, p.name AS plan_name
         FROM enrollments e
         INNER JOIN students s ON s.id = e.student_id
         LEFT JOIN plans p ON p.id = e.plan_id
         WHERE e.id = :id`,
        { id: req.params.id }
      );

      const enrollment = rows[0];

      await connection.execute(
        `INSERT INTO accounting_entries (enrollment_id, student_id, plan_id, amount, description)
         SELECT :enrollment_id, :student_id, :plan_id, :amount, :description
         WHERE NOT EXISTS (
           SELECT 1 FROM accounting_entries WHERE enrollment_id = :enrollment_id
         )`,
        {
          enrollment_id: enrollment.id,
          student_id: enrollment.student_id,
          plan_id: enrollment.plan_id,
          amount: enrollment.paid_amount,
          description: `Pagamento liberado - ${enrollment.full_name} - ${enrollment.plan_name || "Plano"}`
        }
      );
    }

    await connection.commit();
    res.json({ message: "Status da matricula atualizado" });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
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
