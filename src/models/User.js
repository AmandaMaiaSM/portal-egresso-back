/** Model da tabela Users**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const User = sequelize.define('User', {

  // =============================
  // ID
  // =============================

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  // =============================
  // NOME
  // =============================

  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // =============================
  // EMAIL
  // =============================

  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },

  // =============================
  // SENHA
  // =============================

  senha: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // =============================
  // TIPO DE USUÁRIO
  // =============================

  tipo: {
    type: DataTypes.ENUM(
      'aluno',
      'empresa',
      'admin'
    ),
    allowNull: false
  },
  
  
  curso: {
    type: DataTypes.STRING,
    allowNull: true
  },

  curso_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // =============================
  // CPF
  // =============================

  cpf: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  cpf_hash: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true
  },

  // =============================
  // CNPJ
  // =============================

  cnpj: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  cnpj_hash: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true
  },

  // =============================
  // TELEFONE
  // =============================

  telefone: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  // =============================
  // ENDEREÇO
  // =============================

  endereco: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  // =============================
  // DADOS DE PERFIL (opcionais)
  // =============================

  // foto de perfil (URL ou base64)
  avatar_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // biografia / apresentação
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  ano_formatura: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  linkedin: {
    type: DataTypes.STRING,
    allowNull: true
  },

  portfolio: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // lista de habilidades do aluno (JSON serializado)
  habilidades: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // =============================
  // CONTROLE
  // =============================

  // marca se a empresa ainda não trocou a senha inicial
  primeiro_acesso: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  // permite desativar um usuário sem apagá-lo
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  // confirmação de e-mail: novos cadastros nascem false e só liberam o
  // login após confirmar o código enviado por e-mail. Contas anteriores à
  // feature recebem true no backfill do migrateDB.
  email_verificado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  // =============================
  // RECUPERAÇÃO DE SENHA
  // =============================

  // hash (SHA-256) do token de redefinição — o token em claro nunca é persistido
  reset_token_hash: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // validade do token de redefinição
  reset_token_expira: {
    type: DataTypes.DATE,
    allowNull: true
  }

});

module.exports = User;