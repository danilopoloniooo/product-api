const AppError = require('../utils/AppError');

// Uso: router.post('/products', authenticate, authorize('ADMIN'), createProduct)
// Precisa rodar DEPOIS do middleware `authenticate`, porque depende de req.user.
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Usuário não autenticado.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Você não tem permissão para acessar este recurso.', 403));
    }

    next();
  };
}

module.exports = authorize;
