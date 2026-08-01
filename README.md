# Product API

API REST de gerenciamento de produtos com autenticação JWT (access + refresh token) e autorização baseada em roles (USER / ADMIN).

🔗 **API em produção**: https://product-api-0w05.onrender.com
(hospedada no plano gratuito do Render — a primeira requisição pode levar ~30s pra "acordar" o servidor, depois disso responde normal)

Teste rápido: https://product-api-0w05.onrender.com/health deve retornar `{"status":"ok"}`

📬 **Collection do Postman**: [`postman_collection.json`](./postman_collection.json) — importe no Postman e teste todos os endpoints sem escrever nenhum comando.

## Stack

- Node.js + Express
- PostgreSQL + Prisma ORM
- JWT (jsonwebtoken)
- bcryptjs (hash de senha)
- Zod (validação)

## Estrutura do projeto

```
src/
├── controllers/    # lógica de cada endpoint
├── routes/         # definição das rotas e middlewares aplicados
├── middlewares/     # auth, autorização, validação, tratamento de erro
├── services/        # geração/verificação de tokens
├── validators/       # schemas Zod
├── config/           # cliente Prisma
└── server.js         # ponto de entrada
prisma/
└── schema.prisma     # modelagem do banco
```

## Setup

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Copie o `.env.example` para `.env` e preencha com seus dados:
   ```bash
   cp .env.example .env
   ```

3. Crie o banco no PostgreSQL (ou use um banco já existente) e ajuste `DATABASE_URL` no `.env`.

4. Rode a migration inicial (isso cria as tabelas `users`, `products` e `refresh_tokens`):
   ```bash
   npx prisma migrate dev --name init
   ```

5. Suba o servidor:
   ```bash
   npm run dev
   ```

A API sobe em `http://localhost:3000` (ou a porta que você definir no `.env`).

## Criando o primeiro ADMIN

Por segurança, o registro público (`POST /auth/register`) sempre cria usuários com role `USER`. Não existe rota para se autopromover a ADMIN — isso é proposital.

Para criar o primeiro ADMIN, registre um usuário normalmente e depois promova ele direto no banco:

```bash
npx prisma studio
```

Abra a tabela `users`, encontre o usuário e mude o campo `role` para `ADMIN`. A partir daí, esse ADMIN pode promover outros usuários via `PUT /users/:id`.

## Endpoints

### Autenticação (`/auth`) — públicos

| Método | Rota | Descrição |
|---|---|---|
| POST | /auth/register | Cria uma conta (sempre como USER) |
| POST | /auth/login | Retorna accessToken + refreshToken |
| POST | /auth/refresh | Troca um refreshToken válido por um novo accessToken |
| POST | /auth/logout | Revoga um refreshToken |

### Usuários (`/users`) — autenticado

| Método | Rota | Quem pode |
|---|---|---|
| GET | /users/me | USER, ADMIN — vê o próprio perfil |
| GET | /users | ADMIN — lista todos os usuários |
| PUT | /users/:id | ADMIN — edita nome/email/role de um usuário |
| DELETE | /users/:id | ADMIN — remove um usuário |

### Produtos (`/products`) — autenticado

| Método | Rota | Quem pode |
|---|---|---|
| GET | /products | USER, ADMIN |
| GET | /products/:id | USER, ADMIN |
| POST | /products | ADMIN |
| PUT | /products/:id | ADMIN |
| DELETE | /products/:id | ADMIN |

## Autenticação nas rotas protegidas

Envie o access token no header:

```
Authorization: Bearer <accessToken>
```

## Exemplo de fluxo (para testar no Postman ou via curl)

1. `POST /auth/register` → cria a conta
2. `POST /auth/login` → recebe `accessToken` e `refreshToken`
3. `GET /users/me` com o header `Authorization: Bearer <accessToken>`
4. Quando o access token expirar (15min por padrão): `POST /auth/refresh` enviando `{ "refreshToken": "..." }` para pegar um novo access token
5. `POST /auth/logout` enviando `{ "refreshToken": "..." }` para revogar

Exemplo com curl, usando a API em produção:

```bash
curl -X POST https://product-api-0w05.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Teste","email":"teste@example.com","password":"Senha123"}'

curl -X POST https://product-api-0w05.onrender.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"Senha123"}'
```

## Regras de validação

- **Senha**: mínimo 8 caracteres, pelo menos 1 letra maiúscula e 1 número
- **Email**: precisa ser um email válido
- **Produto**: nome obrigatório (mín. 2 caracteres), preço deve ser positivo, estoque não pode ser negativo
