const express = require("express");
const pool = require("../config/database");
const apiError = require("../utils/apiError");

const router = express.Router();

// Confirma o email a partir do token enviado para aluno ou professor.
router.get("/confirm", async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const { token } = req.query;
    if (!token) throw apiError("Token de confirmacao ausente");

    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT id, person_type, person_id
       FROM email_confirmations
       WHERE token = :token AND confirmed_at IS NULL AND expires_at > NOW()
       LIMIT 1`,
      { token }
    );

    if (!rows.length) throw apiError("Token invalido ou expirado", 400);

    const confirmation = rows[0];
    const table = confirmation.person_type === "teacher" ? "teachers" : "students";

    await connection.execute(
      `UPDATE ${table} SET email_confirmed = 1 WHERE id = :id`,
      { id: confirmation.person_id }
    );

    await connection.execute(
      "UPDATE email_confirmations SET confirmed_at = NOW() WHERE id = :id",
      { id: confirmation.id }
    );

    await connection.commit();
    res.send("<h1>Email confirmado com sucesso.</h1><p>Voce ja pode fechar esta pagina.</p>");
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

module.exports = router;
