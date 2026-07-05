/**Model da tabela de depoimentos**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Depoimento = sequelize.define('Depoimento', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  // aluno autor do depoimento
  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // texto do depoimento
  texto: {
    type: DataTypes.TEXT,
    allowNull: false
  },

  // foto exibida junto ao depoimento (URL ou base64)
  foto_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // só aparece no portal público depois de aprovado pelo admin
  aprovado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }

});

module.exports = Depoimento;
