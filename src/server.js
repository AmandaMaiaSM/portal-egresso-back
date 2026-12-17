/**Inicialização do servidor**/

require('dotenv').config();

const app = require('./app');

const sequelize  = require('./config/database');
const seedAdmin  = require('./utils/seedAdmin');
const migrateDB  = require('./utils/migrateDB');

// carregar models
require('./models/User');
require('./models/Vaga');
require('./models/Candidatura');
require('./models/Noticia');
require('./models/Emprego');
require('./models/Depoimento');
require('./models/Slide');
require('./models/Unidade');
require('./models/Diretor');
require('./models/Trilha');
require('./models/Modulo');
require('./models/ProgressoTrilha');
require('./models/Curso');
require('./models/Habilidade');
require('./models/AlunoHabilidade');
require('./models/VagaHabilidade');
require('./models/Mensagem');
require('./models/Notificacao');
require('./models/PreRegistroAluno');
require('./models/CodigoVerificacao');

// registrar as relações entre os models (depois dos models, antes do sync)
require('./models/associations');

// inicialização do banco:
// - sequelize.sync() (sem force/alter) só cria as tabelas e índices que ainda
//   não existem, a partir dos models. Nunca altera nem apaga colunas ou dados,
//   por isso roda em todos os ambientes — inclusive no primeiro deploy em um
//   banco vazio (ex.: MySQL da Hostinger).
// - migrateDB() completa o que o sync() não faz (índices extras e colunas
//   novas em bancos já existentes), de forma aditiva e idempotente.
async function iniciar() {

  await sequelize.sync();

  await migrateDB();
  await seedAdmin();

  // sem PORT definida, usa 3000 (sem o padrão, o Node escolheria uma porta aleatória)
  const PORT = Number(process.env.PORT) || 3000;

  app.listen(PORT, () => {
    console.log(
      `Servidor rodando em http://localhost:${PORT}`
    );
  });

}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar o servidor:', erro.message);
  process.exit(1);
});
