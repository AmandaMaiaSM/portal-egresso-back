/**Tabela de junção N:N entre vagas e habilidades requeridas**/

const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const VagaHabilidade = sequelize.define('VagaHabilidade', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  vaga_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  habilidade_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

}, {
  indexes: [
    { unique: true, fields: ['vaga_id', 'habilidade_id'] }
  ]
});

module.exports = VagaHabilidade;
