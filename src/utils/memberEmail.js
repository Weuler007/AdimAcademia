const pool = require("../config/database");
const apiError = require("./apiError");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function ensureMemberEmailIsAvailable(email) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    throw apiError("Email e obrigatorio");
  }

  const [rows] = await pool.execute(
    `SELECT email FROM students WHERE email = :email
     UNION
     SELECT email FROM teachers WHERE email = :email
     LIMIT 1`,
    { email: normalizedEmail }
  );

  if (rows.length) {
    throw apiError("Este email ja esta cadastrado para outro membro", 409);
  }

  return normalizedEmail;
}

module.exports = { ensureMemberEmailIsAvailable, normalizeEmail };
