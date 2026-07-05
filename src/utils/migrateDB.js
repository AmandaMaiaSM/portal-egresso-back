const sequelize = require('../config/database');

/**
 * Migração aditiva e idempotente do schema.
 *
 * Funciona como um "runner" leve de migrations: roda no boot em todos os
 * ambientes (inclusive produção, onde o sequelize.sync() fica desativado).
 * Só adiciona o que falta — nunca remove nem altera dados existentes.
 *
 * Próximo passo recomendado: migrar para um runner versionado
 * (umzug / sequelize-cli) quando o projeto exigir rollback e histórico.
 */

// colunas que devem existir
const colunasPendentes = [
  { tabela: 'Users', coluna: 'habilidades', definicao: 'TEXT' },
  { tabela: 'Users', coluna: 'curso_id',    definicao: 'INTEGER REFERENCES "Cursos"(id) ON DELETE SET NULL' },
  { tabela: 'Users', coluna: 'reset_token_hash',   definicao: 'VARCHAR(255)' },
  { tabela: 'Users', coluna: 'reset_token_expira', definicao: 'TIMESTAMP WITH TIME ZONE' },
  { tabela: 'ProgressoTrilhas', coluna: 'modulos_concluidos', definicao: "TEXT DEFAULT '[]'" },
  { tabela: 'Vagas', coluna: 'curso_id', definicao: 'INTEGER REFERENCES "Cursos"(id) ON DELETE SET NULL' },
  // detalhamento rico da vaga
  { tabela: 'Vagas', coluna: 'requisitos', definicao: 'TEXT' },
  { tabela: 'Vagas', coluna: 'beneficios', definicao: 'TEXT' },
  { tabela: 'Vagas', coluna: 'modalidade', definicao: 'VARCHAR(255)' },
  { tabela: 'Vagas', coluna: 'salario_min', definicao: 'INTEGER' },
  { tabela: 'Vagas', coluna: 'salario_max', definicao: 'INTEGER' },
  { tabela: 'Vagas', coluna: 'salario_combinar', definicao: 'BOOLEAN DEFAULT false' },
  { tabela: 'Vagas', coluna: 'carga_horaria', definicao: 'VARCHAR(255)' },
  { tabela: 'Vagas', coluna: 'vagas_quantidade', definicao: 'INTEGER' },
  { tabela: 'Vagas', coluna: 'etapas', definicao: 'TEXT' },
  // pipeline configurável de candidaturas
  { tabela: 'Candidaturas', coluna: 'etapa', definicao: "VARCHAR(255) DEFAULT 'inscrito'" },
  { tabela: 'Candidaturas', coluna: 'motivo_reprovacao', definicao: 'TEXT' },
  { tabela: 'Candidaturas', coluna: 'entrevista_data', definicao: 'TIMESTAMP WITH TIME ZONE' },
  { tabela: 'Candidaturas', coluna: 'entrevista_local', definicao: 'VARCHAR(255)' },
  { tabela: 'Candidaturas', coluna: 'entrevista_link', definicao: 'VARCHAR(255)' },
  { tabela: 'Candidaturas', coluna: 'entrevista_confirmada', definicao: 'BOOLEAN' },
];

// tabelas que devem existir (criadas via SQL idempotente)
const tabelasPendentes = [
  `CREATE TABLE IF NOT EXISTS "AlunoHabilidades" (
     id SERIAL PRIMARY KEY,
     aluno_id INTEGER NOT NULL REFERENCES "Users"(id) ON DELETE CASCADE,
     habilidade_id INTEGER NOT NULL REFERENCES "Habilidades"(id) ON DELETE CASCADE,
     "createdAt" TIMESTAMP WITH TIME ZONE,
     "updatedAt" TIMESTAMP WITH TIME ZONE,
     UNIQUE (aluno_id, habilidade_id)
   )`,
  `CREATE TABLE IF NOT EXISTS "VagaHabilidades" (
     id SERIAL PRIMARY KEY,
     vaga_id INTEGER NOT NULL REFERENCES "Vagas"(id) ON DELETE CASCADE,
     habilidade_id INTEGER NOT NULL REFERENCES "Habilidades"(id) ON DELETE CASCADE,
     "createdAt" TIMESTAMP WITH TIME ZONE,
     "updatedAt" TIMESTAMP WITH TIME ZONE,
     UNIQUE (vaga_id, habilidade_id)
   )`,
  `CREATE TABLE IF NOT EXISTS "Mensagems" (
     id SERIAL PRIMARY KEY,
     candidatura_id INTEGER NOT NULL REFERENCES "Candidaturas"(id) ON DELETE CASCADE,
     autor_id INTEGER NOT NULL REFERENCES "Users"(id) ON DELETE CASCADE,
     autor_tipo VARCHAR(255) NOT NULL,
     texto TEXT NOT NULL,
     lida BOOLEAN DEFAULT false,
     "createdAt" TIMESTAMP WITH TIME ZONE,
     "updatedAt" TIMESTAMP WITH TIME ZONE
   )`,
  `CREATE TABLE IF NOT EXISTS "Notificacaos" (
     id SERIAL PRIMARY KEY,
     usuario_id INTEGER NOT NULL REFERENCES "Users"(id) ON DELETE CASCADE,
     tipo VARCHAR(255),
     titulo VARCHAR(255) NOT NULL,
     texto TEXT,
     link VARCHAR(255),
     lida BOOLEAN DEFAULT false,
     "createdAt" TIMESTAMP WITH TIME ZONE,
     "updatedAt" TIMESTAMP WITH TIME ZONE
   )`,
  `CREATE TABLE IF NOT EXISTS "CodigoVerificacaos" (
     id SERIAL PRIMARY KEY,
     email VARCHAR(255) NOT NULL,
     codigo_hash VARCHAR(255) NOT NULL,
     finalidade VARCHAR(255) NOT NULL,
     user_id INTEGER REFERENCES "Users"(id) ON DELETE CASCADE,
     expira_em TIMESTAMP WITH TIME ZONE NOT NULL,
     tentativas INTEGER DEFAULT 0,
     consumido_em TIMESTAMP WITH TIME ZONE,
     "createdAt" TIMESTAMP WITH TIME ZONE,
     "updatedAt" TIMESTAMP WITH TIME ZONE
   )`
];

// índices em FKs e colunas de filtro (P3) + unicidade de candidatura (B2).
// CREATE INDEX IF NOT EXISTS é idempotente no PostgreSQL.
const indicesPendentes = [
  // candidaturas: impede dupla candidatura e acelera filtros
  'CREATE UNIQUE INDEX IF NOT EXISTS "uniq_candidatura_aluno_vaga" ON "Candidaturas" (aluno_id, vaga_id)',
  'CREATE INDEX IF NOT EXISTS "idx_candidatura_vaga"   ON "Candidaturas" (vaga_id)',
  'CREATE INDEX IF NOT EXISTS "idx_candidatura_aluno"  ON "Candidaturas" (aluno_id)',
  'CREATE INDEX IF NOT EXISTS "idx_candidatura_status" ON "Candidaturas" (status)',
  // vagas
  'CREATE INDEX IF NOT EXISTS "idx_vaga_empresa" ON "Vagas" (empresa_id)',
  'CREATE INDEX IF NOT EXISTS "idx_vaga_curso"   ON "Vagas" (curso_id)',
  'CREATE INDEX IF NOT EXISTS "idx_vaga_status"  ON "Vagas" (status)',
  // empregos
  'CREATE INDEX IF NOT EXISTS "idx_emprego_aluno"   ON "Empregos" (aluno_id)',
  'CREATE INDEX IF NOT EXISTS "idx_emprego_empresa" ON "Empregos" (empresa_id)',
  'CREATE INDEX IF NOT EXISTS "idx_emprego_vaga"    ON "Empregos" (vaga_id)',
  // usuários
  'CREATE INDEX IF NOT EXISTS "idx_user_tipo"  ON "Users" (tipo)',
  'CREATE INDEX IF NOT EXISTS "idx_user_curso" ON "Users" (curso_id)',
  // códigos de verificação: acelera a busca por (email, finalidade)
  'CREATE INDEX IF NOT EXISTS "idx_codigo_email_finalidade" ON "CodigoVerificacaos" (email, finalidade)',
  // notícias
  'CREATE INDEX IF NOT EXISTS "idx_noticia_status" ON "Noticias" (status)',
  // depoimentos
  'CREATE INDEX IF NOT EXISTS "idx_depoimento_aprovado" ON "Depoimentos" (aprovado)',
  'CREATE INDEX IF NOT EXISTS "idx_depoimento_aluno"    ON "Depoimentos" (aluno_id)',
  // progresso de trilhas
  'CREATE INDEX IF NOT EXISTS "idx_progresso_aluno"  ON "ProgressoTrilhas" (aluno_id)',
  'CREATE INDEX IF NOT EXISTS "idx_progresso_trilha" ON "ProgressoTrilhas" (trilha_id)',
  // comunicação
  'CREATE INDEX IF NOT EXISTS "idx_mensagem_candidatura" ON "Mensagems" (candidatura_id)',
  'CREATE INDEX IF NOT EXISTS "idx_notificacao_usuario" ON "Notificacaos" (usuario_id, lida)',
];

async function migrateDB() {

  // garantir tabelas
  for (const sql of tabelasPendentes) {
    await sequelize.query(sql);
  }

  // garantir colunas
  for (const { tabela, coluna, definicao } of colunasPendentes) {
    const [rows] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = :tabela AND column_name = :coluna`,
      { replacements: { tabela, coluna } }
    );

    if (rows.length === 0) {
      await sequelize.query(
        `ALTER TABLE "${tabela}" ADD COLUMN "${coluna}" ${definicao}`
      );
      console.log(`[migrate] Coluna ${tabela}.${coluna} adicionada`);
    }
  }

  // email_verificado: adiciona a coluna e faz o BACKFILL das contas já
  // existentes como verificadas (elas antecedem a verificação por e-mail e
  // não podem ser bloqueadas no login). Novos cadastros nascem false pela
  // default do model. Este bloco roda uma única vez — quando a coluna ainda
  // não existe — evitando reverter usuários não verificados em boots futuros.
  {
    const [rows] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_name = 'Users' AND column_name = 'email_verificado'`
    );

    if (rows.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "email_verificado" BOOLEAN DEFAULT false`
      );
      await sequelize.query(`UPDATE "Users" SET "email_verificado" = true`);
      console.log('[migrate] Coluna Users.email_verificado adicionada + backfill das contas existentes');
    }
  }

  // garantir índices (cada um isolado: dados legados duplicados não devem
  // derrubar o boot — apenas registram um aviso)
  for (const sql of indicesPendentes) {
    try {
      await sequelize.query(sql);
    } catch (erro) {
      console.warn(`[migrate] Índice não criado: ${erro.message}`);
    }
  }
}

module.exports = migrateDB;
