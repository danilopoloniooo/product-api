// Middleware genérico: recebe um schema Zod e valida req.body com ele.
// Se falhar, formata os erros do Zod numa resposta 400 legível.
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensagem: issue.message,
      }));

      return res.status(400).json({
        status: 'error',
        message: 'Dados inválidos.',
        errors,
      });
    }

    // Substitui req.body pelos dados já validados/parseados
    req.body = result.data;
    next();
  };
}

module.exports = validate;
