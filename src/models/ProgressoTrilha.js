/**Model do progresso de um aluno em uma trilha**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const ProgressoTrilha = sequelize.define('ProgressoTrilha', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  aluno_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  trilha_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  // true quando o aluno conclui a trilha
  concluida: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  // percentual de 0 a 100 (calculado a partir de ProgressoConteudo)
  percentual: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }

});

module.exports = ProgressoTrilha;
