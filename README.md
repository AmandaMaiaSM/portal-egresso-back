# Portal de Egressos — API (Back-end)

API REST do Portal de Egressos do IEMA, construída com **Node.js + Express 5**,
**Sequelize** (ORM) e **MySQL / MariaDB**. Fornece autenticação (JWT), gestão de
alunos/egressos, empresas parceiras, vagas, candidaturas, trilhas de cursos,
notícias, depoimentos e um painel administrativo.

## Tecnologias principais

- [Node.js](https://nodejs.org/) + [Express 5](https://expressjs.com/)
- [Sequelize 6](https://sequelize.org/) + [MySQL](https://www.mysql.com/) 8 / [MariaDB](https://mariadb.org/) 10.6+ (driver `mysql2`)
- [JSON Web Token](https://github.com/auth0/node-jsonwebtoken) para autenticação
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) (hash de senha) + AES-256 (criptografia de dados sensíveis)
- [Nodemailer](https://nodemailer.com/) para envio de e-mails (SMTP)
- [Multer](https://github.com/expressjs/multer) e [xlsx](https://sheetjs.com/) para upload e importação de planilhas

## Pré-requisitos

- **Node.js 20+** e **npm**
- **MySQL 8** (ou **MariaDB 10.6+**, como o da Hostinger) — pode ser via Docker (recomendado, já há um `docker-compose.yml`) ou uma instância local

---

## Fluxo para iniciar o projeto (do zero)

Passos para quem acabou de clonar o repositório:

### 1. Entrar na pasta e instalar dependências

```bash
cd portal-egresso-back
npm install
```

### 2. Subir o banco de dados (MySQL via Docker)

```bash
docker-compose up -d
```

Isso sobe um container MySQL 8.4 (`portal-egresso-db`) com:

- Banco: `portal_egresso`
- Usuário/senha: `portal` / `portal`
- Porta: **3307** no host → 3306 no container

> Se preferir usar um MySQL/MariaDB próprio (sem Docker), basta ter um banco
> `portal_egresso` criado (de preferência com charset `utf8mb4`) e ajustar a
> `DATABASE_URL` no `.env`. As tabelas são criadas pela própria API.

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
> `mysql://portal:portal@localhost:3307/portal_egresso`.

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
2. **`sequelize.sync()`** — cria as tabelas e índices que ainda não existem, a partir dos models. Nunca altera nem apaga colunas ou dados, por isso roda em todos os ambientes (inclusive no primeiro deploy, com o banco vazio);
3. **`migrateDB()`** — migração aditiva e idempotente: índices extras e colunas novas em bancos que já existem (sem apagar dados);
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
| `TRUST_PROXY` | Quantos proxies ficam na frente da API. **Na Hostinger use `1`**: sem isso todos os acessos parecem vir do mesmo IP e o limite de tentativas de login (10 a cada 15 min) passa a valer para o portal inteiro. Em desenvolvimento local, não defina. |
| `DATABASE_URL` | String de conexão do MySQL/MariaDB usada pelo Sequelize. Formato: `mysql://usuario:senha@host:porta/banco`. Se a senha tiver caracteres especiais (`@ : / # ?`), codifique-a (ex.: `@` vira `%40`). |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | Só para o MySQL 8 local do `docker-compose.yml` (conexão sem TLS com usuário `caching_sha2_password`): defina `true`. Na Hostinger (MariaDB) não defina. |
| `FRONTEND_URL` | Origem liberada no CORS (o front que pode consumir a API). Padrão `http://localhost:5173`. |
| `NODE_ENV` | Use `production` no servidor (boa prática para as dependências). Não muda mais a criação das tabelas. |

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

O e-mail institucional do Google (Google Workspace, ex.: `@iema.edu.ma.gov.br`) funciona igual:
`SMTP_HOST=smtp.gmail.com`, `SMTP_USER` e `MAIL_FROM` com o endereço completo e `SMTP_PASS` com a senha
de app (gerada em <https://myaccount.google.com/apppasswords>, colada sem espaços). Se a página de
senhas de app não aparecer, o administrador do domínio bloqueou esse recurso e precisa liberá-lo.
Na Hostinger a porta 25 é fechada: use `SMTP_PORT=465` com `SMTP_SECURE=true` (ou `587` com `false`).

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
- As tabelas são criadas pela API ao iniciar (`sync()` + `migrateDB()`). O arquivo
  `src/banco` traz o mesmo schema em SQL, apenas como referência (ou para importar
  manualmente pelo phpMyAdmin, se preferir).

## Banco de dados: MySQL / MariaDB

O projeto nasceu no PostgreSQL e foi migrado para MySQL/MariaDB (para rodar na
hospedagem da Hostinger). Alguns ajustes em `src/config/database.js` mantêm o
comportamento que existia no Postgres:

- **Textos longos:** campos `TEXT` dos models viram `LONGTEXT` (imagens em base64
  passam do limite de 64 KB do `TEXT` do MySQL).
- **Datas com milissegundos:** campos de data viram `DATETIME(3)`, mantendo a
  ordem das listagens por `createdAt`.
- **Modo estrito por sessão:** dado inválido ou grande demais gera erro, em vez de
  ser cortado em silêncio, independente da configuração do servidor.
- **Charset `utf8mb4` / collation `utf8mb4_unicode_ci`:** acentos e emojis funcionam.

Diferenças de comportamento em relação ao Postgres:

- Comparações de texto **não diferenciam maiúsculas/minúsculas**: `Fulano@Email.com`
  e `fulano@email.com` são o mesmo e-mail (no login e no índice único).
- As buscas (`?q=`, `?nome=`...) também **ignoram acentos**: buscar `joao` encontra
  `João`.

### Deploy na Hostinger (web app Node.js)

1. No hPanel, crie o banco em **Bancos de dados → MySQL** e anote nome, usuário e senha.
2. Crie o web app Node.js (Express), com comando de start `npm start`.
3. Nas variáveis de ambiente, defina `DATABASE_URL=mysql://USUARIO:SENHA@HOST:3306/BANCO`
   (o host aparece no hPanel junto do banco) e as demais variáveis do `.env.example`.
4. No primeiro start, a API cria as tabelas e o administrador padrão sozinha.
