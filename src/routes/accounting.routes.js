const express = require("express");
const pool = require("../config/database");
const { requireAdminPassword } = require("../middlewares/admin.middleware");

const router = express.Router();

router.get("/", requireAdminPassword, async (_req, res, next) => {
  try {
    const [entries] = await pool.execute(
      `SELECT a.id, a.enrollment_id, a.student_id, s.full_name AS student_name,
              a.plan_id, p.name AS plan_name, a.amount, a.entry_type,
              a.description, a.created_at
       FROM accounting_entries a
       INNER JOIN students s ON s.id = a.student_id
       LEFT JOIN plans p ON p.id = a.plan_id
       ORDER BY a.created_at DESC`
    );

    res.json(entries);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
