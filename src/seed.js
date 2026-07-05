/**
 * Seed inicial.
 *
 * Cria um usuário administrador caso ainda não exista nenhum.
 * É necessário porque a rota pública de cadastro não permite criar admins.
 *
 * Uso: npm run seed
 */

require('dotenv').config();

const sequelize = require('./config/database');

// carregar models e relações antes de usar o banco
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
require('./models/associations');

const User = require('./models/User');

const {
  hashPassword,
  encryptData
} = require('./utils/crypto');

// dados do admin inicial (troque a senha após o primeiro login)
const ADMIN = {
  nome: 'Administrador',
  email: 'admin@iema.com',
  senha: 'admin123'
};

async function seed() {

  await sequelize.sync();

  const jaExiste = await User.findOne({
    where: { tipo: 'admin' }
  });

  if (jaExiste) {
    console.log('Já existe um admin. Nada a fazer.');
    return;
  }

  await User.create({
    nome: ADMIN.nome,
    email: ADMIN.email,
    senha: await hashPassword(ADMIN.senha),
    tipo: 'admin',
    telefone: encryptData('000000000'),
    endereco: encryptData('Endereço institucional'),
    // exige troca da senha no primeiro acesso
    primeiro_acesso: true
  });

  // nunca registrar a senha em log
  console.log('Admin criado com sucesso:');
  console.log(`  email: ${ADMIN.email}`);
  console.log('  senha: definida no seed — troque-a no primeiro acesso.');

}

seed()
  .then(() => sequelize.close())
  .then(() => process.exit(0))
  .catch((erro) => {
    console.error('Erro ao rodar o seed:', erro.message);
    process.exit(1);
  });
