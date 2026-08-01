const express = require('express');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { createProductSchema, updateProductSchema } = require('../validators/productValidator');

const router = express.Router();

// Todas as rotas de produto exigem estar autenticado
router.use(authenticate);

router.get('/', getAllProducts); // USER e ADMIN
router.get('/:id', getProductById); // USER e ADMIN

router.post('/', authorize('ADMIN'), validate(createProductSchema), createProduct);
router.put('/:id', authorize('ADMIN'), validate(updateProductSchema), updateProduct);
router.delete('/:id', authorize('ADMIN'), deleteProduct);

module.exports = router;
