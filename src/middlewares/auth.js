const { verifyAccessToken } = require('../services/tokenService');
const AppError = require('../utils/AppError');

// Protege rotas: exige um access token válido no header
// Authorization: Bearer <token>
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Token de acesso não fornecido.', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    // Anexamos os dados do usuário na request para uso posterior
    // (controllers, middleware de role, etc.)
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    next(err); // cai no errorHandler (trata JsonWebTokenError/TokenExpiredError)
  }
}

module.exports = authenticate;
