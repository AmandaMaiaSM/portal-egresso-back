/** Registro de um aluno que assistiu/leu um conteúdo de trilha **/

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProgressoConteudo = sequelize.define('ProgressoConteudo', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  conteudo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  assistido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  assistido_em: {
    type: DataTypes.DATE,
    allowNull: true
  }

}, {
  indexes: [
    { unique: true, fields: ['aluno_id', 'conteudo_id'] }
  ]
});

module.exports = ProgressoConteudo;
