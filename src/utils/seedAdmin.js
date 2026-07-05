/**
 * Criação automática do admin padrão na inicialização do servidor.
 * Usa as variáveis ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA do .env.
 * Não faz nada se já existir um usuário do tipo admin.
 */

const User = require('../models/User');
const { hashPassword, encryptData } = require('./crypto');

// ====================================================
// seedAdmin
// ====================================================

async function seedAdmin() {

  const jaExiste = await User.findOne({ where: { tipo: 'admin' } });

  if (jaExiste) {
    return;
  }

  const nome  = process.env.ADMIN_NOME  || 'Administrador';
  const email = process.env.ADMIN_EMAIL || 'admin@iema.com';
  const senha = process.env.ADMIN_SENHA || 'admin123';

  await User.create({
    nome,
    email,
    senha: await hashPassword(senha),
    tipo: 'admin',
    telefone: encryptData('000000000'),
    endereco: encryptData('Endereço institucional'),
    // exige troca da senha no primeiro acesso
    primeiro_acesso: true,
    // admin já nasce com e-mail verificado (não passa por confirmação)
    email_verificado: true,
  });

  // nunca registrar a senha em log
  console.log('[seed] Admin padrão criado com sucesso.');
  console.log(`[seed]   email: ${email}`);
  console.log('[seed]   senha definida via ADMIN_SENHA — troque-a no primeiro acesso.');

}

module.exports = seedAdmin;
