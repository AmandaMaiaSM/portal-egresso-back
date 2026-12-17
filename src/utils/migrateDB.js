const sequelize = require('../config/database');

/**
 * Migração aditiva e idempotente do schema (MySQL / MariaDB).
 *
 * As tabelas e colunas nascem do sequelize.sync() (server.js), a partir dos
 * models. Este arquivo cuida do que o sync() não faz sozinho:
 *  - índices de desempenho e a unicidade da candidatura (aluno + vaga);
 *  - colunas novas em bancos que já estão em produção (o sync() não altera
 *    tabelas existentes).
 *
 * Tudo aqui consulta o information_schema antes de agir (o MySQL não tem
 * CREATE INDEX IF NOT EXISTS), então pode rodar a cada boot sem efeito
 * colateral. Só adiciona o que falta — nunca remove nem altera dados.
 *
 * Próximo passo recomendado: migrar para um runner versionado
 * (umzug / sequelize-cli) quando o projeto exigir rollback e histórico.
 */

// colunas novas para bancos já existentes (bancos novos já recebem tudo pelo
// sync()). Ao adicionar um campo em um model que já está em produção,
// registre-o aqui com a definição em sintaxe MySQL. Exemplo:
//   { tabela: 'Vagas', coluna: 'nova_coluna', definicao: 'VARCHAR(255) NULL' }
const colunasPendentes = [];

// índices em FKs e colunas de filtro (P3) + unicidade de candidatura (B2)
const indicesPendentes = [
  // candidaturas: impede dupla candidatura e acelera filtros
  { nome: 'uniq_candidatura_aluno_vaga', tabela: 'Candidaturas', colunas: ['aluno_id', 'vaga_id'], unico: true },
  { nome: 'idx_candidatura_vaga',   tabela: 'Candidaturas', colunas: ['vaga_id'] },
  { nome: 'idx_candidatura_aluno',  tabela: 'Candidaturas', colunas: ['aluno_id'] },
  { nome: 'idx_candidatura_etapa',  tabela: 'Candidaturas', colunas: ['etapa'] },
  // vagas
  { nome: 'idx_vaga_empresa', tabela: 'Vagas', colunas: ['empresa_id'] },
  { nome: 'idx_vaga_curso',   tabela: 'Vagas', colunas: ['curso_id'] },
  { nome: 'idx_vaga_status',  tabela: 'Vagas', colunas: ['status'] },
  // empregos
  { nome: 'idx_emprego_aluno',   tabela: 'Empregos', colunas: ['aluno_id'] },
  { nome: 'idx_emprego_empresa', tabela: 'Empregos', colunas: ['empresa_id'] },
  { nome: 'idx_emprego_vaga',    tabela: 'Empregos', colunas: ['vaga_id'] },
  // usuários
  { nome: 'idx_user_tipo',  tabela: 'Users', colunas: ['tipo'] },
  { nome: 'idx_user_curso', tabela: 'Users', colunas: ['curso_id'] },
  // códigos de verificação: acelera a busca por (email, finalidade)
  { nome: 'idx_codigo_email_finalidade', tabela: 'CodigoVerificacaos', colunas: ['email', 'finalidade'] },
  // notícias (o Sequelize nomeia a tabela do model Noticia como "Noticia")
  { nome: 'idx_noticia_status', tabela: 'Noticia', colunas: ['status'] },
  // depoimentos
  { nome: 'idx_depoimento_aprovado', tabela: 'Depoimentos', colunas: ['aprovado'] },
  { nome: 'idx_depoimento_aluno',    tabela: 'Depoimentos', colunas: ['aluno_id'] },
  // progresso de trilhas
  { nome: 'idx_progresso_aluno',  tabela: 'ProgressoTrilhas', colunas: ['aluno_id'] },
  { nome: 'idx_progresso_trilha', tabela: 'ProgressoTrilhas', colunas: ['trilha_id'] },
  // comunicação
  { nome: 'idx_mensagem_candidatura', tabela: 'Mensagems', colunas: ['candidatura_id'] },
  { nome: 'idx_notificacao_usuario',  tabela: 'Notificacaos', colunas: ['usuario_id', 'lida'] },
];

// nomes vêm só das listas acima (nunca do usuário); a crase protege
// palavras reservadas e a diferença de maiúsculas no nome das tabelas
const id = (nome) => `\`${nome}\``;

async function colunaExiste(tabela, coluna) {
  const [rows] = await sequelize.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = :tabela AND column_name = :coluna`,
    { replacements: { tabela, coluna } }
  );
  return rows.length > 0;
}

async function indiceExiste(tabela, nome) {
  const [rows] = await sequelize.query(
    `SELECT 1 FROM information_schema.statistics
     WHERE table_schema = DATABASE() AND table_name = :tabela AND index_name = :nome
     LIMIT 1`,
    { replacements: { tabela, nome } }
  );
  return rows.length > 0;
}

async function migrateDB() {

  // garantir colunas
  for (const { tabela, coluna, definicao } of colunasPendentes) {
    if (!(await colunaExiste(tabela, coluna))) {
      await sequelize.query(`ALTER TABLE ${id(tabela)} ADD COLUMN ${id(coluna)} ${definicao}`);
      console.log(`[migrate] Coluna ${tabela}.${coluna} adicionada`);
    }
  }

  // garantir índices (cada um isolado: dados legados duplicados não devem
  // derrubar o boot — apenas registram um aviso)
  for (const { nome, tabela, colunas, unico } of indicesPendentes) {
    try {
      if (await indiceExiste(tabela, nome)) continue;
      await sequelize.query(
        `CREATE ${unico ? 'UNIQUE ' : ''}INDEX ${id(nome)} ON ${id(tabela)} (${colunas.map(id).join(', ')})`
      );
    } catch (erro) {
      console.warn(`[migrate] Índice ${nome} não criado: ${erro.message}`);
    }
  }
}

module.exports = migrateDB;
