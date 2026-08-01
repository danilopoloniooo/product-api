const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

function excludePassword(user) {
  const { password, ...rest } = user;
  return rest;
}

// GET /users/me — qualquer usuário autenticado vê o próprio perfil
async function getMyProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }
    res.status(200).json({ status: 'success', data: excludePassword(user) });
  } catch (err) {
    next(err);
  }
}

// GET /users — apenas ADMIN
async function getAllUsers(req, res, next) {
  try {
    const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: users.map(excludePassword),
    });
  } catch (err) {
    next(err);
  }
}

// PUT /users/:id — apenas ADMIN (pode editar nome, email, role de qualquer um)
async function updateUser(req, res, next) {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    const user = await prisma.user.update({ where: { id }, data: req.body });

    res.status(200).json({ status: 'success', data: excludePassword(user) });
  } catch (err) {
    next(err);
  }
}

// DELETE /users/:id — apenas ADMIN
async function deleteUser(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (id === req.user.id) {
      throw new AppError('Você não pode excluir a própria conta por aqui.', 400);
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    await prisma.user.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyProfile, getAllUsers, updateUser, deleteUser };
