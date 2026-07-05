/* Arquivo responsável por:  - criptografar senha  - criptografar dados sensíveis  - gerar hash para CPF/CNPJ */

const bcrypt = require('bcrypt');
const crypto = require('crypto');

// =============================
// CONFIGURAÇÃO DA CRIPTOGRAFIA
// =============================

const ALGORITHM = 'aes-256-cbc';

// chave de 32 bytes
const SECRET_KEY = crypto
  .createHash('sha256')
  .update(process.env.SECRET_KEY)
  .digest();

// tamanho do vetor de inicialização (16 bytes para AES-CBC)
const IV_LENGTH = 16;

// =============================
// HASH DE SENHA
// =============================

async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

// =============================
// COMPARAR SENHA
// =============================

async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

// =============================
// CRIPTOGRAFAR DADOS
// =============================

function encryptData(data) {

  // gerar IV aleatório a cada operação
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(
    ALGORITHM,
    SECRET_KEY,
    iv
  );

  let encrypted = cipher.update(data, 'utf8', 'hex');

  encrypted += cipher.final('hex');

  // armazenar o IV junto ao dado: "iv:dado"
  return iv.toString('hex') + ':' + encrypted;
}

// =============================
// DESCRIPTOGRAFAR DADOS
// =============================

function decryptData(encryptedData) {

  // separar o IV do dado: "iv:dado"
  const [ivHex, dadoHex] = encryptedData.split(':');

  const iv = Buffer.from(ivHex, 'hex');

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    SECRET_KEY,
    iv
  );

  let decrypted = decipher.update(
    dadoHex,
    'hex',
    'utf8'
  );

  decrypted += decipher.final('utf8');

  return decrypted;
}

// =============================
// HASH PARA BUSCA
// =============================

function hashData(data) {

  return crypto
    .createHash('sha256')
    .update(data)
    .digest('hex');
}

// =============================
// GERAR SENHA ALEATÓRIA
// =============================

// usada no primeiro acesso da empresa e na recuperação de senha
function gerarSenhaAleatoria(tamanho = 8) {

  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  let senha = '';

  // bytes extras para garantir que sempre haverá caracteres suficientes
  const bytes = crypto.randomBytes(tamanho * 2);

  for (let i = 0; i < bytes.length && senha.length < tamanho; i++) {
    senha += chars[bytes[i] % chars.length];
  }

  return senha;
}

// =============================
// GERAR CÓDIGO DE VERIFICAÇÃO
// =============================

// código de 6 caracteres para verificação por e-mail.
// alfabeto: apenas MAIÚSCULAS + números, sem caracteres ambíguos
// (O, 0, I, 1) para facilitar a digitação humana.
function gerarCodigoVerificacao() {

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const tamanho = 6;
  let codigo = '';

  const bytes = crypto.randomBytes(tamanho * 2);

  for (let i = 0; i < bytes.length && codigo.length < tamanho; i++) {
    codigo += chars[bytes[i] % chars.length];
  }

  return codigo;
}

module.exports = {
  hashPassword,
  comparePassword,
  encryptData,
  decryptData,
  hashData,
  gerarSenhaAleatoria,
  gerarCodigoVerificacao
};

