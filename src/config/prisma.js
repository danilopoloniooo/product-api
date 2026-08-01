const { PrismaClient } = require('@prisma/client');

// Singleton: reaproveita a mesma conexão em vez de abrir uma nova
// a cada arquivo que importa o Prisma.
const prisma = new PrismaClient();

module.exports = prisma;
