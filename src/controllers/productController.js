const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

// GET /products — USER e ADMIN podem ver
async function getAllProducts(req, res, next) {
  try {
    const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });
    res.status(200).json({ status: 'success', results: products.length, data: products });
  } catch (err) {
    next(err);
  }
}

// GET /products/:id
async function getProductById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new AppError('Produto não encontrado.', 404);
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (err) {
    next(err);
  }
}

// POST /products — apenas ADMIN (garantido pelo middleware de rota)
async function createProduct(req, res, next) {
  try {
    const { name, description, price, stock } = req.body;

    const product = await prisma.product.create({
      data: { name, description, price, stock: stock ?? 0 },
    });

    res.status(201).json({ status: 'success', data: product });
  } catch (err) {
    next(err);
  }
}

// PUT /products/:id — apenas ADMIN
async function updateProduct(req, res, next) {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Produto não encontrado.', 404);
    }

    const product = await prisma.product.update({
      where: { id },
      data: req.body,
    });

    res.status(200).json({ status: 'success', data: product });
  } catch (err) {
    next(err);
  }
}

// DELETE /products/:id — apenas ADMIN
async function deleteProduct(req, res, next) {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Produto não encontrado.', 404);
    }

    await prisma.product.delete({ where: { id } });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
