const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
  findRefreshToken,
} = require('../services/tokenService');

const SALT_ROUNDS = 10;

// POST /auth/register
// Cria uma conta. Sempre como USER — ninguém vira ADMIN se auto-cadastrando.
// (promover alguém a ADMIN é feito depois, por outro ADMIN, via PUT /users/:id)
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('Este email já está cadastrado.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: 'USER' },
    });

    // Nunca retornamos a senha (nem o hash) na resposta
    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({ status: 'success', data: userWithoutPassword });
  } catch (err) {
    next(err);
  }
}

// POST /auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Mensagem genérica de propósito: não revelamos se foi o email
      // ou a senha que estava errada (evita enumeração de usuários).
      throw new AppError('Email ou senha inválidos.', 401);
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new AppError('Email ou senha inválidos.', 401);
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user);

    res.status(200).json({
      status: 'success',
      data: {
        accessToken,
        refreshToken,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /auth/refresh
// Troca um refresh token válido por um novo access token.
async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError('Refresh token não fornecido.', 400);
    }

    // 1. O token precisa ser válido criptograficamente (assinatura + validade)
    const payload = verifyRefreshToken(refreshToken);

    // 2. E precisa existir no banco (não ter sido revogado por um logout)
    const storedToken = await findRefreshToken(refreshToken);
    if (!storedToken) {
      throw new AppError('Refresh token inválido ou revogado.', 401);
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new AppError('Usuário não encontrado.', 401);
    }

    const newAccessToken = generateAccessToken(user);

    res.status(200).json({ status: 'success', data: { accessToken: newAccessToken } });
  } catch (err) {
    next(err);
  }
}

// POST /auth/logout
// Revoga o refresh token, então ele não pode mais ser usado para gerar novos access tokens.
async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError('Refresh token não fornecido.', 400);
    }

    await revokeRefreshToken(refreshToken);

    res.status(200).json({ status: 'success', message: 'Logout realizado com sucesso.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout };
