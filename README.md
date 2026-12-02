# API Fitinity Community

Back-end desenvolvido em Node.js e Express para a aplicação **Fitinity Community** (Atividade Final — Programação Web).

Desenvolvido por **João Vítor**.

## O que foi usado

- **Node.js** e **Express** para as rotas REST
- **MySQL** (`mysql2`) para persistência dos dados
- **JWT** (`jsonwebtoken`) para autenticação
- **bcrypt** para criptografia de senhas
- **Multer** para upload de imagens
- **Swagger UI** para documentação e testes

## Como rodar o projeto

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Crie o banco de dados:**
   Importe ou rode o arquivo `database.sql` no seu MySQL (MySQL Workbench, phpMyAdmin ou terminal) para criar o banco `fitinity` e as tabelas.

3. **Configure o `.env`:**
   Copie o `.env.example` para `.env` e ajuste a senha do seu banco local:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=
   DB_NAME=fitinity
   JWT_SECRET=segredo_fitinity_2026
   JWT_EXPIRES_IN=1d
   ```

4. **Inicie o servidor:**
   ```bash
   npm run dev
   ```
   - API: `http://localhost:3000`
   - Documentação Swagger: `http://localhost:3000/api-docs`

## Tabelas do Banco

- `users`: dados do usuário e caminho do avatar
- `posts`: publicações com texto e imagem opcional
- `likes`: relação única entre usuário e post curtido
- `comments`: comentários vinculados a usuário e post

## Rotas Principais

### Autenticação
- `POST /api/auth/register` — Cria conta (impede e-mail duplicado e salva senha com bcrypt)
- `POST /api/auth/login` — Valida senha e devolve token JWT

### Perfil (requer token)
- `GET /api/users/me` — Retorna dados do usuário logado
- `PATCH /api/users/me` — Atualiza nome ou e-mail
- `POST /api/users/me/avatar` — Envia foto de perfil (JPG/PNG/WEBP até 2MB)
- `DELETE /api/users/me/avatar` — Apaga foto de perfil atual

### Publicações e Interações (requer token)
- `POST /api/posts` — Cria post (`content` + `image` opcional)
- `GET /api/posts` — Lista feed ordenado do mais recente para o mais antigo
- `GET /api/posts/:id` — Busca um post específico
- `PATCH /api/posts/:id` — Edita post (apenas o autor)
- `DELETE /api/posts/:id` — Exclui post e sua imagem (apenas o autor)
- `POST /api/posts/:id/likes` — Curte um post
- `DELETE /api/posts/:id/likes` — Remove curtida
- `POST /api/posts/:id/comments` — Comenta em um post
- `GET /api/posts/:id/comments` — Lista comentários do post
- `PATCH /api/comments/:commentId` — Edita comentário (apenas o autor)
- `DELETE /api/comments/:commentId` — Apaga comentário (apenas o autor)