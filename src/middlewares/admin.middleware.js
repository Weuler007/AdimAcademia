const apiError = require("../utils/apiError");

function getAdminPassword() {
  // Em desenvolvimento existe uma senha padrao para facilitar teste local.
  // Em producao, defina ADMIN_PASSWORD no .env obrigatoriamente.
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV !== "production") return "admin123";
  return null;
}

function requireAdminPassword(req, _res, next) {
  const configuredPassword = getAdminPassword();
  const providedPassword = req.get("X-Admin-Password");

  if (!configuredPassword) {
    next(apiError("Senha administrativa nao configurada no servidor", 503));
    return;
  }

  if (!providedPassword || providedPassword !== configuredPassword) {
    next(apiError("Senha administrativa invalida", 401));
    return;
  }

  next();
}

module.exports = { requireAdminPassword };
