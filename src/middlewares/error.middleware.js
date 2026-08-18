function notFound(req, res, next) {
  const error = new Error(`Rota nao encontrada: ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

function errorHandler(error, _req, res, _next) {
  let status = error.status || 500;
  let message = error.message || "Erro interno no servidor";

  if (error.code === "ER_DUP_ENTRY") {
    status = 409;
    message = "Registro duplicado";
  }

  res.status(status).json({
    message
  });
}

module.exports = { notFound, errorHandler };
