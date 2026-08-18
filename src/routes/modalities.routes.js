const express = require("express");
const pool = require("../config/database");
const apiError = require("../utils/apiError");
const { requireAdminPassword } = require("../middlewares/admin.middleware");

const router = express.Router();

// Lista modalidades com o nome do professor responsavel, quando houver.
router.get("/", async (_req, res, next) => {
  try {
    const [modalities] = await pool.execute(
      `SELECT m.id, m.name, m.description, m.weekly_schedule, m.max_students,
              m.teacher_id, t.full_name AS teacher_name
       FROM modalities m
       LEFT JOIN teachers t ON t.id = m.teacher_id
       ORDER BY m.name`
    );

    res.json(modalities);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, description, weekly_schedule, max_students, teacher_id } = req.body;

    if (!name) throw apiError("Nome da modalidade e obrigatorio");

    const [result] = await pool.execute(
      `INSERT INTO modalities (name, description, weekly_schedule, max_students, teacher_id)
       VALUES (:name, :description, :weekly_schedule, :max_students, :teacher_id)`,
      {
        name,
        description: description || null,
        weekly_schedule: weekly_schedule || null,
        max_students: max_students || 30,
        teacher_id: teacher_id || null
      }
    );

    res.status(201).json({ id: result.insertId, message: "Modalidade cadastrada" });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const { name, description, weekly_schedule, max_students, teacher_id } = req.body;

    const [result] = await pool.execute(
      `UPDATE modalities
       SET name = :name,
           description = :description,
           weekly_schedule = :weekly_schedule,
           max_students = :max_students,
           teacher_id = :teacher_id
       WHERE id = :id`,
      {
        id: req.params.id,
        name,
        description: description || null,
        weekly_schedule: weekly_schedule || null,
        max_students: max_students || 30,
        teacher_id: teacher_id || null
      }
    );

    if (!result.affectedRows) throw apiError("Modalidade nao encontrada", 404);
    res.json({ message: "Modalidade atualizada" });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdminPassword, async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM modalities WHERE id = :id", {
      id: req.params.id
    });

    if (!result.affectedRows) throw apiError("Modalidade nao encontrada", 404);
    res.json({ message: "Modalidade removida" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
