const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';

const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// Access token: curto (15min), vai no header Authorization de cada request.
// Se vazar, o estrago é limitado pelo tempo curto de vida.
function generateAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
}

// Refresh token: longo (7 dias), usado só para pedir um novo access token.
// Guardamos ele no banco para poder revogar no logout.
async function generateRefreshToken(user) {
  const token = jwt.sign({ sub: user.id }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
  });

  const decoded = jwt.decode(token);
  const expiresAt = new Date(decoded.exp * 1000);

  await prisma.refreshToken.create({
    data: {
      token,
      userId: user.id,
      expiresAt,
    },
  });

  return token;
}

function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

async function revokeRefreshToken(token) {
  // deleteMany em vez de delete: não quebra se o token já não existir
  await prisma.refreshToken.deleteMany({ where: { token } });
}

async function findRefreshToken(token) {
  return prisma.refreshToken.findUnique({ where: { token } });
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  revokeRefreshToken,
  findRefreshToken,
};
