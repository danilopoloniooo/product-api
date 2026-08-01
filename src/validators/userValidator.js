const { z } = require('zod');

// Usado pelo ADMIN para editar um usuário (rota PUT /users/:id)
const updateUserSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

module.exports = { updateUserSchema };
