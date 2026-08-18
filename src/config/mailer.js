const nodemailer = require("nodemailer");

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT || 587),
    secure: String(process.env.MAIL_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS
    }
  });
}

async function sendConfirmationEmail({ to, name, token }) {
  const appUrl = process.env.APP_URL || "http://localhost:3333";
  const confirmUrl = `${appUrl}/api/email/confirm?token=${token}`;

  if (!process.env.MAIL_HOST || !process.env.MAIL_USER || !process.env.MAIL_PASS) {
    console.log(`SMTP nao configurado. Link de confirmacao para ${to}: ${confirmUrl}`);
    return;
  }

  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: "Confirme seu email - GymForceproject",
    html: `
      <h2>Bem-vindo(a), ${name}</h2>
      <p>Confirme seu email para liberar seu cadastro no GymForceproject.</p>
      <p><a href="${confirmUrl}">Confirmar email</a></p>
      <p>Se voce nao solicitou esse cadastro, ignore esta mensagem.</p>
    `
  });
}

module.exports = { sendConfirmationEmail };
