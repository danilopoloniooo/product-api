// Erro "operacional": algo que esperamos que possa acontecer
// (email duplicado, produto não encontrado, senha errada...)
// e que queremos comunicar ao cliente de forma controlada,
// em vez de deixar o Node estourar um stack trace cru.
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
