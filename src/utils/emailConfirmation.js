const { v4: uuidv4 } = require("uuid");
const pool = require("../config/database");
const { sendConfirmationEmail } = require("../config/mailer");

async function createEmailConfirmation({ personType, personId, email, name }) {
  const token = uuidv4();

  await pool.execute(
    `INSERT INTO email_confirmations (person_type, person_id, email, token, expires_at)
     VALUES (:personType, :personId, :email, :token, DATE_ADD(NOW(), INTERVAL 24 HOUR))`,
    { personType, personId, email, token }
  );

  // Em desenvolvimento, configure um SMTP real ou serviço de teste como Mailtrap.
  await sendConfirmationEmail({ to: email, name, token });
}

module.exports = { createEmailConfirmation };
