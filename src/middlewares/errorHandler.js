const AppError = require('../utils/AppError');

// Middleware de 4 argumentos = Express reconhece isso como error handler.
// Precisa ser o ÚLTIMO middleware registrado em app.js.
function errorHandler(err, req, res, next) {
  // Erro esperado, criado por nós (AppError)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // Erro de validação do Prisma (ex: violação de unique constraint)
  if (err.code === 'P2002') {
    return res.status(409).json({
      status: 'error',
      message: `Já existe um registro com esse ${err.meta?.target?.[0] || 'valor'}.`,
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      status: 'error',
      message: 'Registro não encontrado.',
    });
  }

  // Erro do jsonwebtoken
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ status: 'error', message: 'Token inválido.' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ status: 'error', message: 'Token expirado.' });
  }

  // Qualquer outro erro não previsto: logamos no servidor,
  // mas não vazamos detalhes internos para o cliente.
  console.error('ERRO NÃO TRATADO:', err);
  return res.status(500).json({
    status: 'error',
    message: 'Erro interno no servidor.',
  });
}

module.exports = errorHandler;
