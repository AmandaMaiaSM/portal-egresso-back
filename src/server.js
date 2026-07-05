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
// - em desenvolvimento, sequelize.sync() ajusta o schema automaticamente
// - em produção, NÃO usamos sync() (evita alterações inadvertidas);
//   o schema é garantido pelo migrateDB() (aditivo e idempotente)
async function iniciar() {

  if (process.env.NODE_ENV !== 'production') {
    await sequelize.sync();
  }

  await migrateDB();
  await seedAdmin();

  app.listen(process.env.PORT, () => {
    console.log(
      `Servidor rodando em http://localhost:${process.env.PORT}`
    );
  });

}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar o servidor:', erro.message);
  process.exit(1);
});
