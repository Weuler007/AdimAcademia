const apiError = require("../utils/apiError");

function getAdminPassword() {
  // Sem senha padrao: defina ADMIN_PASSWORD no .env obrigatoriamente.
  return process.env.ADMIN_PASSWORD || null;
}

function requireAdminPassword(req, _res, next) {
  const configuredPassword = getAdminPassword();
  const providedPassword = req.get("X-Admin-Password");

  if (!configuredPassword) {
    next(apiError("Senha administrativa nao configurada no servidor. Defina ADMIN_PASSWORD no .env", 503));
    return;
  }

  if (!providedPassword || providedPassword !== configuredPassword) {
    next(apiError("Senha administrativa invalida", 401));
    return;
  }

  next();
}

module.exports = { requireAdminPassword };
