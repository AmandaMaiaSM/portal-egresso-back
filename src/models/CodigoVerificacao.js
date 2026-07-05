/**Model dos códigos de verificação enviados por e-mail**/

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Tabela única reutilizada pelos 4 fluxos:
// cadastro, reset_senha, troca_email, troca_senha.
const CodigoVerificacao = sequelize.define('CodigoVerificacao', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  // destino do código. No fluxo de troca de e-mail, é o NOVO e-mail.
  email: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // guardamos apenas o hash (SHA-256) do código, nunca o código em claro
  codigo_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },

  finalidade: {
    type: DataTypes.ENUM('cadastro', 'reset_senha', 'troca_email', 'troca_senha'),
    allowNull: false
  },

  // conta associada (quando existe): fluxos de troca e reset
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  expira_em: {
    type: DataTypes.DATE,
    allowNull: false
  },

  // tentativas de validação erradas (trava após um limite)
  tentativas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },

  // marca de uso único
  consumido_em: {
    type: DataTypes.DATE,
    allowNull: true
  }

});

module.exports = CodigoVerificacao;
