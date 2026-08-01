const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Nome do produto deve ter pelo menos 2 caracteres.'),
  description: z.string().trim().optional(),
  price: z.number().positive('Preço deve ser um número positivo.'),
  stock: z.number().int().nonnegative('Estoque não pode ser negativo.').optional(),
});

// No update, todos os campos são opcionais (mas se vierem, seguem as mesmas regras)
const updateProductSchema = createProductSchema.partial();

module.exports = { createProductSchema, updateProductSchema };
