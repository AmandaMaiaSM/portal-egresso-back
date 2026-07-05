# Portal de Egressos — API (Back-end)

API REST do Portal de Egressos do IEMA, construída com **Node.js + Express 5**,
**Sequelize** (ORM) e **PostgreSQL**. Fornece autenticação (JWT), gestão de
alunos/egressos, empresas parceiras, vagas, candidaturas, trilhas de cursos,
notícias, depoimentos e um painel administrativo.

## Tecnologias principais

- [Node.js](https://nodejs.org/) + [Express 5](https://expressjs.com/)
- [Sequelize 6](https://sequelize.org/) + [PostgreSQL](https://www.postgresql.org/) (driver `pg`)
- [JSON Web Token](https://github.com/auth0/node-jsonwebtoken) para autenticação
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) (hash de senha) + AES-256 (criptografia de dados sensíveis)
- [Nodemailer](https://nodemailer.com/) para envio de e-mails (SMTP)
- [Multer](https://github.com/expressjs/multer) e [xlsx](https://sheetjs.com/) para upload e importação de planilhas

## Pré-requisitos

- **Node.js 20+** e **npm**
- **PostgreSQL 16** — pode ser via Docker (recomendado, já há um `docker-compose.yml`) ou uma instância local

---

## Fluxo para iniciar o projeto (do zero)

Passos para quem acabou de clonar o repositório:

### 1. Entrar na pasta e instalar dependências

```bash
cd portal-egresso-back
npm install
```

### 2. Subir o banco de dados (PostgreSQL via Docker)

```bash
docker-compose up -d
```

Isso sobe um container PostgreSQL 16 (`portal-egresso-db`) com:

- Banco: `portal_egresso`
- Usuário/senha: `postgres` / `postgres`
- Porta: **5433** no host → 5432 no container

> Se preferir usar um PostgreSQL próprio (sem Docker), basta ter um banco
> `portal_egresso` criado e ajustar a `DATABASE_URL` no `.env`.

### 3. Configurar as variáveis de ambiente

Copie o arquivo de exemplo e ajuste os valores:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

> ⚠️ A `DATABASE_URL` do `.env.example` vem com `usuario:senha`. Se você usar o
> banco do `docker-compose.yml`, troque para as credenciais do container:
> `postgresql://postgres:postgres@localhost:5433/portal_egresso`.

Veja a seção [Variáveis de ambiente](#variáveis-de-ambiente) para o significado de cada uma.

### 4. Rodar a API

```bash
# desenvolvimento (reinício automático com nodemon)
npm run dev

# produção
npm start
```

Ao iniciar, o servidor (`src/server.js`) executa automaticamente:

1. **Carrega os models** e registra as associações entre eles;
2. **`sequelize.sync()`** — apenas fora de produção (`NODE_ENV !== 'production'`), ajusta o schema ao modelo;
3. **`migrateDB()`** — migração aditiva e idempotente (garante o schema em produção sem apagar dados);
4. **`seedAdmin()`** — cria o **administrador padrão** na primeira inicialização (usando `ADMIN_*`), se ainda não existir nenhum admin;
5. Sobe a API em `http://localhost:PORT` (padrão `3000`), com as rotas sob o prefixo `/api`.

O admin padrão nasce com `primeiro_acesso: true`, exigindo troca de senha no primeiro login.

### 5. (Opcional) Popular dados de exemplo

```bash
npm run seed
```

---

## Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe a API com `nodemon` (reinício automático ao salvar) |
| `npm start` | Sobe a API com `node` (uso em produção) |
| `npm run seed` | Executa o script de seed (`src/seed.js`) para popular dados |

---

## Variáveis de ambiente

Todas ficam no arquivo `.env` (não versionado). Baseie-se no `.env.example`.

### Aplicação e banco

| Variável | Para que serve |
| --- | --- |
| `PORT` | Porta em que a API escuta (padrão `3000`). |
| `DATABASE_URL` | String de conexão do PostgreSQL usada pelo Sequelize. Formato: `postgresql://usuario:senha@host:porta/banco`. |
| `FRONTEND_URL` | Origem liberada no CORS (o front que pode consumir a API). Padrão `http://localhost:5173`. |
| `NODE_ENV` | Quando `production`, desativa o `sequelize.sync()` (o schema passa a depender só do `migrateDB`). |

### Segurança e autenticação

| Variável | Para que serve |
| --- | --- |
| `JWT_SECRET` | Segredo usado para **assinar e validar os tokens JWT** de login. Deve ser longo e aleatório. |
| `SECRET_KEY` | Chave base para **criptografar dados sensíveis** (AES-256) no banco — ex.: telefone e endereço. É derivada via SHA-256 antes de usar. ⚠️ Se mudar depois que houver dados salvos, eles não poderão mais ser descriptografados. |

### Administrador padrão

Usadas apenas pelo `seedAdmin()` na primeira inicialização (se ainda não existir admin).

| Variável | Para que serve |
| --- | --- |
| `ADMIN_NOME` | Nome do administrador padrão. |
| `ADMIN_EMAIL` | E-mail de login do administrador padrão. |
| `ADMIN_SENHA` | Senha inicial do administrador (trocada no primeiro acesso). |

### E-mail (SMTP)

Usado pelo Nodemailer para enviar códigos de verificação, senhas de primeiro acesso e recuperação de senha.
Para Gmail, requer conta com verificação em 2 etapas e uma **Senha de app**.

| Variável | Para que serve |
| --- | --- |
| `SMTP_HOST` | Host do servidor SMTP (ex.: `smtp.gmail.com`). |
| `SMTP_PORT` | Porta SMTP (ex.: `587`). |
| `SMTP_SECURE` | `true` para conexão TLS direta (porta 465); `false` para STARTTLS (porta 587). |
| `SMTP_USER` | Usuário/e-mail de autenticação no SMTP. |
| `SMTP_PASS` | Senha (ou senha de app) do SMTP. |
| `MAIL_FROM_NAME` | Nome exibido como remetente dos e-mails. |
| `MAIL_FROM` | Endereço de e-mail usado como remetente. |

---

## Estrutura resumida

```text
src/
├── config/       # Conexão com o banco (Sequelize)
├── constants/    # Constantes (ex.: pipeline de candidatura)
├── controllers/  # Recebem as requisições e chamam os services
├── middlewares/  # Autenticação, checagem de admin, rate limit
├── models/       # Models Sequelize e suas associações
├── routes/       # Definição das rotas da API (prefixo /api)
├── services/     # Regras de negócio
├── utils/        # crypto, e-mail, migração, seed do admin, paginação
├── app.js        # Configuração do Express (CORS, JSON, rotas)
├── server.js     # Bootstrap: sync/migrate/seed e listen
└── seed.js       # Script de dados de exemplo (npm run seed)
```

## Notas

- Todas as rotas ficam sob o prefixo **`/api`** (ex.: `POST /api/login`).
- O corpo das requisições aceita até **5 MB** (para permitir imagens em base64).
- Em produção, defina `NODE_ENV=production` para não usar `sync()` — o schema é garantido pelo `migrateDB()`.
